import GetStarted from './GetStarted';
import { usePageMeta } from '../hooks/usePageMeta';

export default function Treatments() {
  usePageMeta('Services & pricing', 'Choose a service and see the flat fee upfront: UTI, respiratory infection and STI check-ins, video visits and ongoing care.');
  return <GetStarted />;
}

