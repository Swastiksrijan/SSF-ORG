import { createFileRoute, redirect } from '@tanstack/react-router';
import { LangProvider } from '../../ims/LangContext';
import ImsInterns from '../../ims/pages/ImsInterns';
const C = () => <ImsInterns />;

const TOKEN_KEY = 'ssf_admin_token';

export const Route = createFileRoute('/ims/interns')({
  beforeLoad: ({ location }) => {
    const token = localStorage.getItem(TOKEN_KEY) || '';
    if (!token) throw redirect({ to: '/ims/login', search: { redirect: location.href }, replace: true });
  },
  component: () => <LangProvider><C /></LangProvider>,
});
