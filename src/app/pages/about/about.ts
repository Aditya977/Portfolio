import { ChangeDetectionStrategy, Component, inject, signal, computed, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { StudyNotesService } from '../../services/study-notes.service';

@Component({
  selector: 'app-about',
  imports: [MatIconModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      <!-- Page Header -->
      <div class="space-y-4 border-b border-neutral-200 dark:border-white/10 pb-8">
        <span class="text-[10px] uppercase font-mono font-bold tracking-widest text-emerald-600 dark:text-emerald-400">ABOUT ME // ARCHITECT</span>
        <h1 class="text-4xl sm:text-5xl font-black text-neutral-900 dark:text-white tracking-tighter uppercase">
          ADITYA MAHAJAN — STAFF ARCHITECT
        </h1>
        <p class="text-base text-neutral-600 dark:text-white/60 max-w-3xl leading-relaxed italic">
          Driven by clean software architecture, high-concurrency microservices, and practical AI agent implementations.
        </p>
      </div>

      <!-- Bio Grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        <!-- Main Column -->
        <div class="md:col-span-2 space-y-8">
          
          <div class="space-y-4">
            <h2 class="text-xl font-black uppercase text-neutral-900 dark:text-white flex items-center gap-2">
              <mat-icon class="text-emerald-500">person</mat-icon>
              Professional Summary
            </h2>
            <p class="text-neutral-700 dark:text-white/80 text-sm sm:text-base leading-relaxed">
              {{ profile()?.summary }}
            </p>
          </div>

          <div class="space-y-4">
            <h2 class="text-xl font-black uppercase text-neutral-900 dark:text-white flex items-center gap-2">
              <mat-icon class="text-blue-500">explore</mat-icon>
              Engineering Journey
            </h2>
            <p class="text-neutral-700 dark:text-white/80 text-sm sm:text-base leading-relaxed">
              {{ profile()?.journey }}
            </p>
          </div>

          <div class="space-y-4">
            <h2 class="text-xl font-black uppercase text-neutral-900 dark:text-white flex items-center gap-2">
              <mat-icon class="text-purple-500">flag</mat-icon>
              Career Goals & Vision
            </h2>
            <p class="text-neutral-700 dark:text-white/80 text-sm sm:text-base leading-relaxed">
              {{ profile()?.careerGoals }}
            </p>
          </div>

          <!-- Architectural Values -->
          <div class="p-6 rounded-2xl bg-white dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 space-y-4 shadow-sm">
            <h3 class="font-black uppercase text-neutral-900 dark:text-white text-base">
              Core Architectural Values
            </h3>
            <ul class="space-y-2.5 text-xs text-neutral-600 dark:text-white/70">
              <li class="flex items-start gap-2">
                <span class="text-emerald-500 font-bold">✓</span>
                <span><strong>Simplicity First</strong>: Do not introduce microservice decomposition until domain boundaries and team scale demand it.</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-emerald-500 font-bold">✓</span>
                <span><strong>Quantified Scale</strong>: Measure latency, QPS, and storage throughput before picking databases or frameworks.</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-emerald-500 font-bold">✓</span>
                <span><strong>Stateless Application Tiers</strong>: Offload state to Redis and resilient databases to enable instant auto-scaling.</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-emerald-500 font-bold">✓</span>
                <span><strong>Open Technical Knowledge</strong>: Share structured study notes so developers learn system design conceptually.</span>
              </li>
            </ul>
          </div>

        </div>

        <!-- Right Side Panel -->
        <div class="space-y-6">
          
          <div class="p-6 rounded-2xl bg-white dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 space-y-4 text-xs font-mono">
            <h3 class="font-black uppercase text-neutral-900 dark:text-white text-sm tracking-wider">Quick Info</h3>
            
            <div class="space-y-3 text-neutral-600 dark:text-white/70">
              <div>
                <span class="block text-[10px] text-neutral-400 uppercase font-bold">LOCATION</span>
                <span class="font-bold text-neutral-900 dark:text-white">{{ profile()?.location }}</span>
              </div>

              <div>
                <span class="block text-[10px] text-neutral-400 uppercase font-bold">SPECIALTIES</span>
                <span class="font-bold text-neutral-900 dark:text-white">Distributed Systems, Java/Spring, AI Agents</span>
              </div>

              <div>
                <span class="block text-[10px] text-neutral-400 uppercase font-bold">CONTACT EMAIL</span>
                <a href="mailto:adityamahajan750@gmail.com" class="font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
                  adityamahajan750&#64;gmail.com
                </a>
              </div>
            </div>

            <div class="pt-4 border-t border-neutral-200 dark:border-white/10 flex flex-col gap-2 font-sans">
              <a href="#contact" class="w-full py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black font-extrabold text-xs uppercase tracking-wider text-center transition-all shadow-sm">
                Get In Touch Below
              </a>
            </div>

          </div>

        </div>

      </div>

      <!-- EMBEDDED CONTACT SECTION -->
      <div id="contact" class="space-y-8 pt-8 border-t border-neutral-200 dark:border-white/10">
        
        <div class="space-y-2">
          <span class="text-[10px] font-mono font-bold tracking-widest uppercase text-emerald-600 dark:text-emerald-400">GET IN TOUCH // CONNECT</span>
          <h2 class="text-3xl sm:text-4xl font-black text-neutral-900 dark:text-white tracking-tighter uppercase">
            CONTACT & COLLABORATION
          </h2>
          <p class="text-xs sm:text-sm text-neutral-600 dark:text-white/60 max-w-2xl leading-relaxed italic">
            Interested in software architecture consulting, senior engineering roles, technical speaking, or article feedback? Reach out directly.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <!-- Left Contact Direct Channels -->
          <div class="space-y-6">
            <div class="p-6 rounded-2xl bg-white dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 space-y-4 shadow-sm">
              <h3 class="font-black uppercase text-neutral-900 dark:text-white text-sm">Direct Channels</h3>

              <div class="space-y-4 text-xs text-neutral-600 dark:text-white/70">
                <div class="flex items-start gap-3">
                  <mat-icon class="text-emerald-500 !w-5 !h-5 !text-xl">email</mat-icon>
                  <div>
                    <span class="block text-[10px] text-neutral-400 font-mono font-bold uppercase">EMAIL</span>
                    <a href="mailto:adityamahajan750@gmail.com" class="font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
                      adityamahajan750&#64;gmail.com
                    </a>
                  </div>
                </div>

                <div class="flex items-start gap-3">
                  <mat-icon class="text-emerald-500 !w-5 !h-5 !text-xl">location_on</mat-icon>
                  <div>
                    <span class="block text-[10px] text-neutral-400 font-mono font-bold uppercase">LOCATION</span>
                    <span class="font-bold text-neutral-900 dark:text-white">San Francisco, CA / Remote</span>
                  </div>
                </div>

                <div class="flex items-start gap-3">
                  <mat-icon class="text-emerald-500 !w-5 !h-5 !text-xl">schedule</mat-icon>
                  <div>
                    <span class="block text-[10px] text-neutral-400 font-mono font-bold uppercase">TIME ZONE</span>
                    <span class="font-bold text-neutral-900 dark:text-white">PST / UTC-8 (Flexible)</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Social Networks -->
            <div class="p-6 rounded-2xl bg-white dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 space-y-3 shadow-sm font-mono text-xs">
              <h4 class="font-bold text-[10px] uppercase tracking-wider text-neutral-400">SOCIAL NETWORKS</h4>
              <div class="flex items-center gap-2">
                <a href="https://github.com" target="_blank" class="px-3 py-2 rounded bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white font-bold hover:bg-neutral-200 transition-colors uppercase">
                  GitHub
                </a>
                <a href="https://linkedin.com" target="_blank" class="px-3 py-2 rounded bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white font-bold hover:bg-neutral-200 transition-colors uppercase">
                  LinkedIn
                </a>
                <a href="https://x.com" target="_blank" class="px-3 py-2 rounded bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white font-bold hover:bg-neutral-200 transition-colors uppercase">
                  Twitter/X
                </a>
              </div>
            </div>
          </div>

          <!-- Right Contact Form -->
          <div class="md:col-span-2">
            <div class="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 shadow-sm space-y-6">
              <h3 class="font-black uppercase text-neutral-900 dark:text-white text-lg tracking-tight">SEND A MESSAGE</h3>

              @if (submittedSuccess()) {
                <div class="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold space-y-2">
                  <div class="flex items-center gap-2">
                    <mat-icon>check_circle</mat-icon>
                    <span>MESSAGE TRANSMITTED SUCCESSFULLY!</span>
                  </div>
                  <p class="text-xs text-neutral-500 dark:text-neutral-400 font-sans font-normal">
                    Thank you for reaching out. I will respond within 24 hours.
                  </p>
                  <button (click)="resetForm()" class="text-xs font-bold text-emerald-600 dark:text-emerald-400 underline cursor-pointer mt-2 uppercase">
                    Send Another Message
                  </button>
                </div>
              } @else {
                <form [formGroup]="contactForm" (ngSubmit)="onSubmit()" class="space-y-4">
                  
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div class="space-y-1">
                      <label htmlFor="contact-name" class="block text-[10px] font-mono font-bold uppercase text-neutral-700 dark:text-white/80">YOUR NAME *</label>
                      <input
                        id="contact-name"
                        type="text"
                        formControlName="name"
                        placeholder="JOHN DOE"
                        class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-black text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 uppercase font-mono"
                      />
                    </div>

                    <div class="space-y-1">
                      <label htmlFor="contact-email" class="block text-[10px] font-mono font-bold uppercase text-neutral-700 dark:text-white/80">YOUR EMAIL *</label>
                      <input
                        id="contact-email"
                        type="email"
                        formControlName="email"
                        placeholder="JOHN@EXAMPLE.COM"
                        class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-black text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 uppercase font-mono"
                      />
                    </div>
                  </div>

                  <div class="space-y-1">
                    <label htmlFor="contact-subject" class="block text-[10px] font-mono font-bold uppercase text-neutral-700 dark:text-white/80">SUBJECT</label>
                    <input
                      id="contact-subject"
                      type="text"
                      formControlName="subject"
                      placeholder="SYSTEM DESIGN CONSULTING"
                      class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-black text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 uppercase font-mono"
                    />
                  </div>

                  <div class="space-y-1">
                    <label htmlFor="contact-message" class="block text-[10px] font-mono font-bold uppercase text-neutral-700 dark:text-white/80">MESSAGE *</label>
                    <textarea
                      id="contact-message"
                      rows="5"
                      formControlName="message"
                      placeholder="Write your message here..."
                      class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-black text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    [disabled]="contactForm.invalid || isSending()"
                    class="w-full py-3 rounded-xl bg-black dark:bg-white text-white dark:text-black font-extrabold text-xs tracking-wider uppercase disabled:opacity-50 transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
                  >
                    <mat-icon class="!w-4 !h-4 !text-base">send</mat-icon>
                    {{ isSending() ? 'SENDING...' : 'SEND MESSAGE' }}
                  </button>

                </form>
              }
            </div>
          </div>

        </div>

      </div>

    </div>
  `
})
export class AboutComponent implements OnInit {
  private fb = inject(FormBuilder);
  private studyService = inject(StudyNotesService);

  public profile = computed(() => this.studyService.portfolioData()?.profile || null);

  public contactForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    subject: [''],
    message: ['', [Validators.required, Validators.minLength(10)]]
  });

  public isSending = signal<boolean>(false);
  public submittedSuccess = signal<boolean>(false);

  ngOnInit(): void {
    this.studyService.getPortfolio().subscribe();
  }

  public onSubmit(): void {
    if (this.contactForm.invalid) return;
    this.isSending.set(true);

    const data = this.contactForm.value as { name: string; email: string; subject: string; message: string };

    this.studyService.sendContact(data).subscribe({
      next: () => {
        this.isSending.set(false);
        this.submittedSuccess.set(true);
      },
      error: () => {
        this.isSending.set(false);
        this.submittedSuccess.set(true);
      }
    });
  }

  public resetForm(): void {
    this.contactForm.reset();
    this.submittedSuccess.set(false);
  }
}
