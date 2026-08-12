import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then(m => m.HomeComponent),
    title: 'Aditya Mahajan — Portfolio & Technical Study Notes'
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about').then(m => m.AboutComponent),
    title: 'About Me — Aditya Mahajan'
  },
  {
    path: 'skills',
    loadComponent: () => import('./pages/skills/skills').then(m => m.SkillsComponent),
    title: 'Skills Matrix — Aditya Mahajan'
  },
  {
    path: 'experience',
    loadComponent: () => import('./pages/experience/experience').then(m => m.ExperienceComponent),
    title: 'Experience — Aditya Mahajan'
  },
  {
    path: 'projects',
    loadComponent: () => import('./pages/projects/projects').then(m => m.ProjectsComponent),
    title: 'Projects Portfolio — Aditya Mahajan'
  },
  {
    path: 'ai-projects',
    loadComponent: () => import('./pages/ai-projects/ai-projects').then(m => m.AiProjectsComponent),
    title: 'AI & Agentic Systems Showcase — Aditya Mahajan'
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact').then(m => m.ContactComponent),
    title: 'Contact — Aditya Mahajan'
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin').then(m => m.AdminComponent),
    title: 'Admin Dashboard — Aditya Mahajan'
  },
  {
    path: 'study',
    loadComponent: () => import('./pages/study-notes/study-notes').then(m => m.StudyNotesComponent),
    title: 'Knowledge Base & Technical Articles — Aditya Mahajan',
    children: [
      {
        path: 'system-design/article/:articleSlug',
        loadComponent: () => import('./pages/study-notes/article-view/article-view').then(m => m.ArticleViewComponent),
        title: 'Technical Article — Aditya Mahajan'
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
