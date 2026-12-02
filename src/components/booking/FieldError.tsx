import { CircleAlertIcon } from 'lucide-react';

export function FieldError({ id, message }: {id: string;message?: string;}) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-3 flex items-center gap-2 text-sm font-medium text-danger-700">
      <CircleAlertIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      {message}
    </p>);

}