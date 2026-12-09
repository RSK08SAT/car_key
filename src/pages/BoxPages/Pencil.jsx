
import PageLayout from './PageLayout';

export default function Pencil({ onBack }) {
  return <PageLayout title="PENCIL" onBack={onBack}>
    <h2>Pencil Challenge</h2>
    <p>Welcome to the pencil game.</p>
  </PageLayout>;
}
