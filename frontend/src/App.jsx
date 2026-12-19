import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout.jsx';
import { NurAngemeldet } from './components/NurAngemeldet.jsx';
import { StartPage } from './pages/StartPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RaumPage } from './pages/RaumPage.jsx';
import { HinweisePage } from './pages/HinweisePage.jsx';
import { HighscorePage } from './pages/HighscorePage.jsx';
import { AussagenlogikPage } from './pages/Aussagenlogik/AussagenlogikPage.jsx';
import { PraedikatenlogikPage } from './pages/Praedikatenlogik/PraedikatenlogikPage.jsx';
import { UnifizierungPage } from './pages/Unifizierung/UnifizierungPage.jsx';
import { MasterTheoremPage } from './pages/MasterTheorem/MasterTheoremPage.jsx';
import { RotSchwarzBaumPage } from './pages/RotschwarzBaum/RotSchwarzBaumPage.jsx';
import { HeapSortPage } from './pages/HeapSort/HeapSortPage.jsx';
import { NichtGefundenPage } from './pages/NichtGefundenPage.jsx';

/** Routen der Anwendung. Raum und Rätsel sind nur mit Anmeldung erreichbar. */
export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<StartPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="hinweise" element={<HinweisePage />} />
        <Route path="highscore" element={<HighscorePage />} />
        <Route element={<NurAngemeldet />}>
          <Route path="raum" element={<RaumPage />} />
          <Route path="raetsel/aussagenlogik" element={<AussagenlogikPage />} />
          <Route path="raetsel/praedikatenlogik" element={<PraedikatenlogikPage />} />
          <Route path="raetsel/unifizierung" element={<UnifizierungPage />} />
          <Route path="raetsel/master-theorem" element={<MasterTheoremPage />} />
          <Route path="raetsel/rot-schwarz-baum" element={<RotSchwarzBaumPage />} />
          <Route path="raetsel/heapsort" element={<HeapSortPage />} />
        </Route>
        <Route path="*" element={<NichtGefundenPage />} />
      </Route>
    </Routes>
  );
}
