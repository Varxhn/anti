import { useCallback, useEffect, useState } from 'react';
import About from './components/About';
import AdminPage from './components/AdminPage';
import Certifications from './components/Certifications';
import Contact from './components/Contact';
import Education from './components/Education';
import Experience from './components/Experience';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Navbar from './components/Navbar';
import Projects from './components/Projects';
import Skills from './components/Skills';
import {
  aboutData,
  certificationsData,
  educationData,
  experienceData,
  personalInfo,
  projectsData,
  skillCategories,
} from './data/portfolioData';

const DEFAULT_PORTFOLIO = {
  personalInfo,
  aboutData,
  educationData,
  skillCategories,
  projectsData,
  certificationsData,
  experienceData,
};

function getBasePath() {
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? base : `${base}/`;
}

function getRelativePath() {
  if (typeof window === 'undefined') return '/';
  const base = getBasePath();
  const pathname = window.location.pathname || '/';
  const withoutBase =
    base !== '/' && pathname.startsWith(base.slice(0, -1))
      ? pathname.slice(base.length - 1)
      : pathname;
  return withoutBase.replace(/\/+$/, '') || '/';
}

function isAdminPath() {
  return getRelativePath() === '/admin';
}

export default function App() {
  const [routeIsAdmin, setRouteIsAdmin] = useState(isAdminPath);
  const [portfolio, setPortfolio] = useState(DEFAULT_PORTFOLIO);

  useEffect(() => {
    const onPopState = () => setRouteIsAdmin(isAdminPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.personalInfo) {
          setPortfolio(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const navigateTo = useCallback((path) => {
    const base = getBasePath();
    const cleanTarget = path.startsWith('/') ? path.slice(1) : path;
    const fullPath = `${base}${cleanTarget}`;
    if (window.location.pathname !== fullPath) {
      window.history.pushState({}, '', fullPath);
    }
    setRouteIsAdmin(path === '/admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (routeIsAdmin) {
    return (
      <AdminPage
        portfolio={portfolio}
        onPortfolioUpdated={setPortfolio}
        onBackToPortfolio={() => navigateTo('/')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#06070a] text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <Navbar personalInfo={portfolio.personalInfo} />

      <main id="main-content" className="relative">
        <Hero personalInfo={portfolio.personalInfo} />
        <About
          personalInfo={portfolio.personalInfo}
          aboutData={portfolio.aboutData}
        />
        <Education educationData={portfolio.educationData} />
        <Skills skillCategories={portfolio.skillCategories} />
        <Projects projectsData={portfolio.projectsData} />
        <Certifications certificationsData={portfolio.certificationsData} />
        <Experience experienceData={portfolio.experienceData} />
        <Contact personalInfo={portfolio.personalInfo} />
      </main>

      <Footer
        personalInfo={portfolio.personalInfo}
        onNavigateAdmin={() => navigateTo('/admin')}
      />
    </div>
  );
}
