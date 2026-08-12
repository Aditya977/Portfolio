import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { StudyNotesService, PortfolioData } from '../../services/study-notes.service';

@Component({
  selector: 'app-ai-projects',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      
      <!-- Header -->
      <div class="space-y-4 border-b border-neutral-200 dark:border-white/10 pb-8">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-mono font-bold uppercase tracking-wider">
          <mat-icon class="!w-3.5 !h-3.5 !text-sm">auto_awesome</mat-icon>
          AI ENGINEERING // AGENTS & RAG
        </div>
        <h1 class="text-4xl sm:text-5xl font-black text-neutral-900 dark:text-white tracking-tighter uppercase">
          AI & AGENT SYSTEMS SHOWCASE
        </h1>
        <p class="text-xs sm:text-sm text-neutral-600 dark:text-white/60 max-w-2xl leading-relaxed italic">
          Deep-dive implementations using Gemini 2.5 Flash, Vector DB RAG pipelines, LangChain agents, Model Context Protocol (MCP), and synthetic quiz generators.
        </p>
      </div>

      <!-- AI Projects Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        @for (proj of aiProjects(); track proj.id) {
          <div class="group rounded-2xl bg-white dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
            
            <div class="relative h-56 overflow-hidden bg-neutral-900 border-b border-neutral-200 dark:border-white/10">
              <img
                [src]="proj.image"
                [alt]="proj.title"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                referrerpolicy="no-referrer"
              />
              <div class="absolute top-3 right-3 px-2.5 py-1 rounded bg-blue-600 text-white text-[10px] font-mono font-bold tracking-wider uppercase flex items-center gap-1">
                <mat-icon class="!w-3 !h-3 !text-xs">auto_awesome</mat-icon> AI AGENT
              </div>
            </div>

            <div class="p-6 space-y-4 flex-1 flex flex-col justify-between">
              <div class="space-y-2">
                <h3 class="text-xl font-black uppercase text-neutral-900 dark:text-white tracking-tight group-hover:text-blue-500 transition-colors">
                  {{ proj.title }}
                </h3>
                <p class="text-xs sm:text-sm text-neutral-600 dark:text-white/70 leading-relaxed">
                  {{ proj.description }}
                </p>

                @if (proj.architectureDetails) {
                  <div class="p-3 rounded-xl bg-neutral-50 dark:bg-black border border-neutral-200 dark:border-white/10 text-xs text-neutral-600 dark:text-white/60 font-mono">
                    <strong class="text-blue-500">AI ARCHITECTURE:</strong> {{ proj.architectureDetails }}
                  </div>
                }
              </div>

              <div class="space-y-4 pt-2">
                <div class="flex flex-wrap gap-1.5">
                  @for (tech of proj.technologies; track tech) {
                    <span class="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-300 text-[10px] font-mono font-bold uppercase">
                      {{ tech }}
                    </span>
                  }
                </div>

                <div class="flex items-center gap-3 pt-2 border-t border-neutral-100 dark:border-white/10 font-mono">
                  <a
                    [href]="proj.githubUrl"
                    target="_blank"
                    class="flex-1 py-2 rounded-lg border border-neutral-300 dark:border-white/10 hover:bg-neutral-100 dark:hover:bg-white/10 text-neutral-900 dark:text-white text-xs font-bold uppercase tracking-wider text-center transition-all flex items-center justify-center gap-1.5"
                  >
                    <mat-icon class="!w-4 !h-4 !text-base">code</mat-icon> View Code
                  </a>
                  <a
                    [href]="proj.liveUrl"
                    target="_blank"
                    class="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider text-center transition-all shadow-sm flex items-center justify-center gap-1.5"
                  >
                    <mat-icon class="!w-4 !h-4 !text-base">smart_toy</mat-icon> Live Demo
                  </a>
                </div>
              </div>

            </div>

          </div>
        }
      </div>

    </div>
  `
})
export class AiProjectsComponent implements OnInit {
  private studyService = inject(StudyNotesService);

  public aiProjects = signal<PortfolioData['projects']>([]);

  ngOnInit(): void {
    this.studyService.getPortfolio().subscribe(p => {
      this.aiProjects.set(p.projects.filter(proj => proj.isAiProject));
    });
  }
}
