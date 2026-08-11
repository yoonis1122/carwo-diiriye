import { Loader2 } from 'lucide-react';

export default function Loader({ message = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center w-full py-20 gap-3 text-slate-500">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
      <p className="font-medium animate-pulse">{message}</p>
    </div>
  );
}
