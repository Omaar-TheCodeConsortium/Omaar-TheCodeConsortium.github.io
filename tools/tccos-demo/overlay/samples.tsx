// The demo has no file uploads. In their place, visitors pick one of three sample CVs to feed to the reader.
import { CVS } from './cvs';

export const sampleFile = (n: number) => new File(['sample'], CVS[n].file, { type: 'application/pdf' });
export const pick = (n: number): any => ({ target: { files: [sampleFile(n)] } });

export default function SampleCvs({ onPick, disabled }: { onPick: (event: any) => void; disabled?: boolean }) {
  return (
    <div data-cv-slot className="grid gap-2">
      {CVS.map((cv, n) => (
        <button key={cv.file} type="button" disabled={disabled} onClick={() => onPick(pick(n))}
          className="flex min-h-[44px] w-full items-center gap-3 rounded-lg border border-border bg-background px-3 py-2 text-left text-sm font-medium text-foreground shadow-sm transition-colors hover:border-brand-primary hover:bg-brand-primary/5 disabled:opacity-50">
          <span aria-hidden="true" className="flex h-8 w-6 shrink-0 flex-col gap-[3px] rounded-[3px] border border-border bg-white px-1 pt-1.5">
            <i className="h-[3px] w-3 bg-slate-700" /><i className="h-[2px] w-full bg-slate-300" /><i className="h-[2px] w-full bg-slate-300" /><i className="h-[2px] w-2 bg-slate-300" />
          </span>
          <span className="min-w-0"><span className="block truncate">{cv.file}</span><span className="block text-xs text-muted-foreground">Sample CV, {cv.role}</span></span>
        </button>
      ))}
    </div>
  );
}
