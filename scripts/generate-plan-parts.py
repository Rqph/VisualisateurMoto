from __future__ import annotations

import json
import math
import re
import shutil
import unicodedata
from pathlib import Path
from typing import Iterable

import numpy as np
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "public" / "data" / "parts.json"
OUTPUT_ROOT = ROOT / "public" / "plan-parts"


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFD", str(value))
    ascii_value = normalized.encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", ascii_value).strip("-").lower()
    return slug or "piece"


def unique_parts(parts: list[dict]) -> list[dict]:
    seen: set[str] = set()
    unique: list[dict] = []
    for part in parts:
        key = str(part.get("number", "")).strip() or str(len(unique) + 1)
        if key in seen:
            continue
        seen.add(key)
        unique.append(part)
    return unique


def dark_mask(gray: np.ndarray) -> np.ndarray:
    background = float(np.percentile(gray, 93))
    threshold = min(226, max(170, int(background - 25)))
    mask = gray < threshold
    height, width = mask.shape

    # EasyParts drawings include a small source watermark in the lower-left corner.
    mask[max(0, height - 74) : height, 0 : min(width, 86)] = False
    mask[:3, :] = False
    mask[-3:, :] = False
    mask[:, :3] = False
    mask[:, -3:] = False
    return mask


def dilate(mask: np.ndarray, radius: int = 1, iterations: int = 1) -> np.ndarray:
    output = mask
    for _ in range(iterations):
        padded = np.pad(output, radius, mode="constant", constant_values=False)
        expanded = np.zeros_like(output)
        height, width = output.shape
        for dy in range(radius * 2 + 1):
            for dx in range(radius * 2 + 1):
                expanded |= padded[dy : dy + height, dx : dx + width]
        output = expanded
    return output


def connected_components(mask: np.ndarray) -> list[dict]:
    height, width = mask.shape
    seen = np.zeros(mask.shape, dtype=bool)
    components: list[dict] = []

    for y in range(height):
        xs = np.where(mask[y] & ~seen[y])[0]
        for start_x in xs:
            if seen[y, start_x] or not mask[y, start_x]:
                continue

            stack = [(int(start_x), int(y))]
            seen[y, start_x] = True
            min_x = max_x = int(start_x)
            min_y = max_y = int(y)
            count = 0

            while stack:
                x, current_y = stack.pop()
                count += 1
                min_x = min(min_x, x)
                max_x = max(max_x, x)
                min_y = min(min_y, current_y)
                max_y = max(max_y, current_y)

                for next_y in range(current_y - 1, current_y + 2):
                    if next_y < 0 or next_y >= height:
                        continue
                    for next_x in range(x - 1, x + 2):
                        if next_x < 0 or next_x >= width or seen[next_y, next_x] or not mask[next_y, next_x]:
                            continue
                        seen[next_y, next_x] = True
                        stack.append((next_x, next_y))

            components.append(
                {
                    "box": [min_x, min_y, max_x, max_y],
                    "pixels": count,
                    "source": "component",
                }
            )

    return components


def expand_box(box: Iterable[int], width: int, height: int, margin: int) -> list[int]:
    x0, y0, x1, y1 = [int(value) for value in box]
    return [
        max(0, x0 - margin),
        max(0, y0 - margin),
        min(width - 1, x1 + margin),
        min(height - 1, y1 + margin),
    ]


def box_area(box: Iterable[int]) -> int:
    x0, y0, x1, y1 = [int(value) for value in box]
    return max(0, x1 - x0 + 1) * max(0, y1 - y0 + 1)


def box_center(box: Iterable[int]) -> tuple[float, float]:
    x0, y0, x1, y1 = [int(value) for value in box]
    return ((x0 + x1) / 2, (y0 + y1) / 2)


def intersection_area(a: Iterable[int], b: Iterable[int]) -> int:
    ax0, ay0, ax1, ay1 = [int(value) for value in a]
    bx0, by0, bx1, by1 = [int(value) for value in b]
    x0 = max(ax0, bx0)
    y0 = max(ay0, by0)
    x1 = min(ax1, bx1)
    y1 = min(ay1, by1)
    if x1 < x0 or y1 < y0:
        return 0
    return (x1 - x0 + 1) * (y1 - y0 + 1)


def reading_order_key(item: dict) -> tuple[int, float, float]:
    center_x, center_y = box_center(item["box"])
    row = int(center_y // 64)
    return (row, center_x, center_y)


def build_candidates(mask: np.ndarray, desired_count: int) -> list[dict]:
    height, width = mask.shape
    image_area = height * width
    candidates: list[dict] = []

    for radius, iterations, source, min_area in [
        (1, 1, "joined-plan-lines", 70),
        (0, 0, "fine-plan-lines", 42),
    ]:
        component_mask = dilate(mask, radius, iterations) if radius else mask
        for component in connected_components(component_mask):
            x0, y0, x1, y1 = component["box"]
            component_width = x1 - x0 + 1
            component_height = y1 - y0 + 1
            area = component_width * component_height

            if component["pixels"] < 14 or area < min_area:
                continue
            if component_width < 4 or component_height < 4:
                continue
            if area > image_area * 0.72:
                continue

            margin = 10 if area < 5000 else 14
            candidate = {
                "box": expand_box(component["box"], width, height, margin),
                "pixels": int(component["pixels"]),
                "source": source,
            }

            duplicate = False
            for existing in candidates:
                overlap = intersection_area(candidate["box"], existing["box"])
                candidate_area = box_area(candidate["box"])
                existing_area = box_area(existing["box"])
                smaller = min(candidate_area, existing_area)
                larger = max(candidate_area, existing_area)
                if smaller and overlap / smaller > 0.82 and larger / smaller < 2.4:
                    duplicate = True
                    break
            if not duplicate:
                candidates.append(candidate)

    candidates.sort(key=reading_order_key)
    if len(candidates) >= desired_count:
        return candidates

    # If a drawing is very connected, fall back to a grid over the active drawing bounds.
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return candidates

    active = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
    needed = desired_count - len(candidates)
    columns = max(1, int(math.ceil(math.sqrt(max(needed, 1) * 1.35))))
    rows = max(1, int(math.ceil(needed / columns)))
    active_width = active[2] - active[0] + 1
    active_height = active[3] - active[1] + 1

    for index in range(needed):
        column = index % columns
        row = index // columns
        x0 = active[0] + int((column / columns) * active_width)
        x1 = active[0] + int(((column + 1) / columns) * active_width)
        y0 = active[1] + int((row / rows) * active_height)
        y1 = active[1] + int(((row + 1) / rows) * active_height)
        candidates.append({"box": expand_box([x0, y0, x1, y1], width, height, 4), "pixels": 0, "source": "grid-fallback"})

    return candidates


def choose_candidate(part: dict, candidates: list[dict], used: set[int]) -> tuple[int, dict]:
    name = str(part.get("name", "")).lower()
    unused = [(index, item) for index, item in enumerate(candidates) if index not in used]
    if not unused:
        index = len(used) % max(1, len(candidates))
        return index, candidates[index]

    def score(index: int, item: dict) -> float:
        area = box_area(item["box"])
        x0, y0, x1, y1 = item["box"]
        width = x1 - x0 + 1
        height = y1 - y0 + 1
        aspect = width / max(1, height)
        value = 0.0

        if any(token in name for token in ["cylinder head", "chassis", "frame", "tank", "crankcase", "cover", "fairing"]):
            value -= math.sqrt(area) * 2.5
        elif any(token in name for token in ["gasket", "chain"]):
            value -= aspect * 80
            value -= math.sqrt(area) * 0.55
        elif any(token in name for token in ["valve", "spring", "fork", "shaft", "pipe", "hose", "cable"]):
            value -= max(aspect, 1 / max(aspect, 0.01)) * 42
        elif any(token in name for token in ["screw", "bolt", "washer", "ring", "pin", "pad", "cap", "bush", "dowel", "insert", "nut"]):
            value += math.sqrt(area) * 0.8
        else:
            value -= math.sqrt(area) * 0.3

        value += index * 0.25
        return value

    selected = min(unused, key=lambda pair: score(pair[0], pair[1]))
    return selected


def transparent_crop(image: Image.Image, gray: np.ndarray, box: list[int]) -> Image.Image:
    x0, y0, x1, y1 = box
    crop = image.crop((x0, y0, x1 + 1, y1 + 1)).convert("RGBA")
    gray_crop = gray[y0 : y1 + 1, x0 : x1 + 1]
    alpha = np.clip((238 - gray_crop.astype(np.int16)) * 3.2, 0, 255).astype(np.uint8)

    rgba = np.array(crop)
    rgba[:, :, 0] = 24
    rgba[:, :, 1] = 32
    rgba[:, :, 2] = 36
    rgba[:, :, 3] = alpha
    return Image.fromarray(rgba, mode="RGBA")


def attach_plan_patches(payload: dict) -> tuple[int, int]:
    if OUTPUT_ROOT.exists():
        resolved = OUTPUT_ROOT.resolve()
        public_root = (ROOT / "public").resolve()
        if public_root not in resolved.parents:
            raise RuntimeError(f"Refusing to clear unexpected directory: {resolved}")
        shutil.rmtree(OUTPUT_ROOT)
    OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)

    generated = 0
    reused = 0

    for view in payload["views"]:
        image_path = ROOT / "public" / str(view["imagePath"]).lstrip("/")
        image = Image.open(image_path).convert("RGB")
        gray = np.array(image.convert("L"))
        mask = dark_mask(gray)
        unique = unique_parts(view["parts"])
        candidates = build_candidates(mask, max(1, len(unique)))
        used: set[int] = set()
        by_number: dict[str, dict] = {}
        view_dir_name = f"{int(view['index']):02d}-{view['diagramId']}"
        view_output = OUTPUT_ROOT / view_dir_name
        view_output.mkdir(parents=True, exist_ok=True)

        for unique_index, part in enumerate(unique):
            number = str(part.get("number", unique_index + 1)).strip() or str(unique_index + 1)
            selected_index, candidate = choose_candidate(part, candidates, used)
            used.add(selected_index)
            crop = transparent_crop(image, gray, candidate["box"])
            file_name = f"{unique_index + 1:03d}-{slugify(number)}-{slugify(part.get('name', 'piece'))}.png"
            output_path = view_output / file_name
            crop.save(output_path, optimize=True)

            width, height = crop.size
            center_x, center_y = box_center(candidate["box"])
            confidence = "component" if candidate["source"] != "grid-fallback" else "fallback"
            patch = {
                "imagePath": f"/plan-parts/{view_dir_name}/{file_name}",
                "sourceBox": [int(value) for value in candidate["box"]],
                "sourceCenter": [round(center_x / image.width, 4), round(center_y / image.height, 4)],
                "pixelSize": [int(width), int(height)],
                "aspect": round(width / max(1, height), 4),
                "confidence": confidence,
                "linePixels": int(candidate["pixels"]),
            }
            by_number[number] = patch
            generated += 1

        view_covered = 0
        for part in view["parts"]:
            number = str(part.get("number", "")).strip()
            if number in by_number:
                part["planPatch"] = by_number[number]
                view_covered += 1
                reused += 1

        view["planExtraction"] = {
            "uniquePatches": len(by_number),
            "partRowsCovered": view_covered,
            "method": "local line-art components",
        }

    return generated, reused


def main() -> None:
    payload = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    generated, covered_rows = attach_plan_patches(payload)
    DATA_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Generated {generated} plan-derived patches and attached them to {covered_rows} part rows.")


if __name__ == "__main__":
    main()
