import {
  Activity, ArrowUp, ClipboardCheck, createIcons, Download, ExternalLink, FileText, Info, LibraryBig, NotebookTabs, Plus,
  RotateCcw, Search, ShieldCheck, TriangleAlert, Upload, Wrench, X
} from 'lucide';

const icons = {
  Activity, ArrowUp, ClipboardCheck, Download, ExternalLink, FileText, Info, LibraryBig, NotebookTabs, Plus,
  RotateCcw, Search, ShieldCheck, TriangleAlert, Upload, Wrench, X
};

/** Remplace les balises `<i data-lucide>` encore présentes dans la page. */
export function refreshIcons() {
  createIcons({ icons, attrs: { 'aria-hidden': 'true' } });
}
