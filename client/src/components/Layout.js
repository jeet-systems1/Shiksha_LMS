import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import GuardianLayout from './guardian/GuardianLayout';
import ChildLayout from './child/ChildLayout';

const Layout = ({ children }) => {
  const { user } = useAuth();

  if (user?.role === 'guardian') {
    return <GuardianLayout>{children}</GuardianLayout>;
  }

  if (user?.role === 'child') {
    return <ChildLayout>{children}</ChildLayout>;
  }

  return <div>{children}</div>;
};

export default Layout;