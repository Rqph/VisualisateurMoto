import {
  Activity, ArrowRight, ArrowUp, ArrowUpRight, Box, Check, ChevronRight, CircleDot, ClipboardCheck, createIcons, Download,
  ExternalLink, FileText, GitCommitHorizontal, History, Info, LibraryBig, Menu, NotebookTabs, PanelTop, Pencil, Plus,
  Gauge, RotateCcw, ScanLine, Search, SearchX, ShieldCheck, Trash2, TriangleAlert, Upload, Wrench, X, Zap
} from 'lucide';

const icons = {
  Activity, ArrowRight, ArrowUp, ArrowUpRight, Box, Check, ChevronRight, CircleDot, ClipboardCheck, Download,
  ExternalLink, FileText, GitCommitHorizontal, History, Info, LibraryBig, Menu, NotebookTabs, PanelTop, Pencil, Plus,
  Gauge, RotateCcw, ScanLine, Search, SearchX, ShieldCheck, Trash2, TriangleAlert, Upload, Wrench, X, Zap
};

/** Remplace les balises `<i data-lucide>` encore présentes dans la page. */
export function refreshIcons() {
  createIcons({ icons, attrs: { 'aria-hidden': 'true' } });
}
