/**
 * @fileoverview Contract Management Platform - Main Application
 */

import { useState, useCallback } from 'react';
import type { Blueprint } from './domain/types';
import { Layout } from './components';
import { BlueprintsPage, ContractsPage } from './pages';

type Page = 'blueprints' | 'contracts';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('blueprints');
  const [blueprintForContract, setBlueprintForContract] = useState<Blueprint | undefined>();

  const handleNavigate = useCallback((page: Page) => {
    setCurrentPage(page);
  }, []);

  const handleCreateContract = useCallback((blueprint: Blueprint) => {
    setBlueprintForContract(blueprint);
    setCurrentPage('contracts');
  }, []);

  const handleBlueprintUsed = useCallback(() => {
    setBlueprintForContract(undefined);
  }, []);

  return (
    <Layout
      currentPage={currentPage}
      onNavigate={handleNavigate}
    >
      {currentPage === 'blueprints' && (
        <BlueprintsPage onUseBlueprint={handleCreateContract} />
      )}
      {currentPage === 'contracts' && (
        <ContractsPage
          initialBlueprint={blueprintForContract}
          onBlueprintUsed={handleBlueprintUsed}
        />
      )}
    </Layout>
  );
}

export default App;
