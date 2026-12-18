import { Compass } from 'lucide-react';
import Button from '../components/common/Button.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function NotFound() {
  return <div className="panel"><EmptyState icon={Compass} title="There is no page at this address" action={<Button to="/">Open the dashboard</Button>}>The link may be old or mistyped.</EmptyState></div>;
}
