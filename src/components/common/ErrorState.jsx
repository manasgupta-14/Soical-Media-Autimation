import { RefreshCw, TriangleAlert } from 'lucide-react';
import Button from './Button.jsx';
import EmptyState from './EmptyState.jsx';

export default function ErrorState({ error, onRetry }) {
  return (
    <div role="alert">
      <EmptyState icon={TriangleAlert} title="This could not be loaded" action={onRetry && <Button variant="secondary" icon={RefreshCw} onClick={() => onRetry()}>Try again</Button>}>
        {error?.message}
      </EmptyState>
    </div>
  );
}
