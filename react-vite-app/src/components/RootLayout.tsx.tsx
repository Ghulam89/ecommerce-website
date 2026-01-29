import React, { ReactElement } from 'react';
import { BottomHeader, Footer, Header } from './index';
import { SiteSettingsProvider } from '@/contexts/SiteSettingsContext';

interface Props {
  children: ReactElement;
}

const RootLayout = ({ children }: Props) => {
  return (
    <SiteSettingsProvider>
      <Header />
      <BottomHeader />
      {children}
      <Footer />
    </SiteSettingsProvider>
  );
};

export default RootLayout;