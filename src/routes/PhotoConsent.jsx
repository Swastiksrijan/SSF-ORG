import { createFileRoute } from '@tanstack/react-router';
import PhotoConsent from '../pages/PhotoConsent';

export const Route = createFileRoute('/PhotoConsent')({
  component: PhotoConsent,
});
