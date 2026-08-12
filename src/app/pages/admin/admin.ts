import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, signal, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { StudyNotesService, Article, Category, Subcategory, PortfolioMetric, ExperienceItem, ProjectItem, SkillCategory, SkillItem, PortfolioData } from '../../services/study-notes.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal';

@Component({
  selector: 'app-admin',
  imports: [MatIconModule, FormsModule, ReactiveFormsModule, ConfirmModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      <!-- Top Title & Navigation Bar -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <div>
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-wider border border-emerald-500/20">
              Firebase Synchronized Admin
            </span>
            <span class="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-mono font-bold">
              v2.1
            </span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-neutral-100 tracking-tight mt-1">
            Control Center & Content Management
          </h1>
        </div>

        <!-- Section Navigation Tabs -->
        <div class="flex items-center gap-1.5 overflow-x-auto text-xs font-semibold p-1.5 bg-neutral-100 dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 scrollbar-none">
          <button
            (click)="activeTab.set('profile')"
            [class]="activeTab() === 'profile' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'"
            class="px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <mat-icon class="!w-4 !h-4 !text-base">account_circle</mat-icon> Profile & Resume
          </button>
          <button
            (click)="activeTab.set('articles')"
            [class]="activeTab() === 'articles' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'"
            class="px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <mat-icon class="!w-4 !h-4 !text-base">article</mat-icon> Articles
          </button>
          <button
            (click)="activeTab.set('taxonomy')"
            [class]="activeTab() === 'taxonomy' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'"
            class="px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <mat-icon class="!w-4 !h-4 !text-base">category</mat-icon> Taxonomy
          </button>
          <button
            (click)="activeTab.set('experience')"
            [class]="activeTab() === 'experience' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'"
            class="px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <mat-icon class="!w-4 !h-4 !text-base">work</mat-icon> Experience
          </button>
          <button
            (click)="activeTab.set('projects')"
            [class]="activeTab() === 'projects' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'"
            class="px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <mat-icon class="!w-4 !h-4 !text-base">folder_special</mat-icon> Projects
          </button>
          <button
            (click)="activeTab.set('skills')"
            [class]="activeTab() === 'skills' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'"
            class="px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <mat-icon class="!w-4 !h-4 !text-base">psychology</mat-icon> Skills
          </button>
          <button
            (click)="activeTab.set('analytics')"
            [class]="activeTab() === 'analytics' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'"
            class="px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <mat-icon class="!w-4 !h-4 !text-base">analytics</mat-icon> Metrics
          </button>
          <button
            (click)="activeTab.set('messages')"
            [class]="activeTab() === 'messages' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'"
            class="px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 relative"
          >
            <mat-icon class="!w-4 !h-4 !text-base">chat</mat-icon> Messages
            @if (contactMessages().length) {
              <span class="px-1.5 py-0.2 text-[9px] rounded-full bg-indigo-500 text-white font-mono font-bold">{{ contactMessages().length }}</span>
            }
          </button>
          <button
            (click)="activeTab.set('subscribers')"
            [class]="activeTab() === 'subscribers' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'"
            class="px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 relative"
          >
            <mat-icon class="!w-4 !h-4 !text-base">mail</mat-icon> Subscribers
            @if (subscribersList().length) {
              <span class="px-1.5 py-0.2 text-[9px] rounded-full bg-amber-500 text-white font-mono font-bold">{{ subscribersList().length }}</span>
            }
          </button>
        </div>
      </div>

      <!-- TAB 1: PROFILE & RESUME MANAGEMENT -->
      @if (activeTab() === 'profile') {
        <div class="space-y-6">
          
          <div class="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
            <div>
              <h3 class="text-xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <mat-icon class="text-emerald-500">account_box</mat-icon>
                Profile Photo, Below Photo Info & Resume Management
              </h3>
              <p class="text-xs text-neutral-500 mt-1">Upload profile avatar, update resume PDF link/file, and manage all personal & background information displayed across the site.</p>
            </div>
            <button
              type="button"
              (click)="saveProfile()"
              [disabled]="isSavingProfile()"
              class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shadow-md disabled:opacity-50"
            >
              <mat-icon class="!w-4 !h-4 !text-base">save</mat-icon>
              {{ isSavingProfile() ? 'Saving to Firebase...' : 'Save All Profile Changes' }}
            </button>
          </div>

          @if (profileSuccess()) {
            <div class="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold flex items-center gap-2 animate-fadeIn">
              <mat-icon class="!w-5 !h-5 !text-xl">check_circle</mat-icon>
              Profile and Resume settings updated successfully! Changes are synced with Firebase Firestore and live across all pages.
            </div>
          }

          @if (toastMessage()) {
            <div class="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold flex items-center justify-between gap-2 animate-fadeIn shadow-sm">
              <div class="flex items-center gap-2">
                <mat-icon class="!w-5 !h-5 !text-xl">check_circle</mat-icon>
                <span>{{ toastMessage() }}</span>
              </div>
              <button (click)="toastMessage.set(null)" class="text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
                <mat-icon class="!w-4 !h-4 !text-base">close</mat-icon>
              </button>
            </div>
          }

          <!-- FEATURED AI RESUME PARSER & INSTANT IMPORTER CARD -->
          <div class="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/30 dark:border-emerald-500/20 space-y-4 shadow-sm">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-500/20 pb-4">
              <div class="flex items-center gap-3">
                <div class="p-3 rounded-xl bg-emerald-600 text-white shadow-md">
                  <mat-icon class="!w-6 !h-6 !text-2xl">auto_awesome</mat-icon>
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <h3 class="font-extrabold text-base text-neutral-900 dark:text-neutral-100">AI Resume Parser & Instant Portfolio Importer</h3>
                    <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono font-bold uppercase">Gemini AI</span>
                  </div>
                  <p class="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
                    Upload a resume (.pdf, .txt, .md, .json) or paste plain text. AI will parse work experience, skills, metrics, and projects into structured portfolio JSON for your interactive review.
                  </p>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Option 1: File Upload -->
              <div class="p-4 rounded-xl border border-dashed border-neutral-300 dark:border-neutral-700 bg-white/70 dark:bg-neutral-900/70 hover:border-emerald-500 transition-all text-xs flex flex-col justify-between space-y-3">
                <div>
                  <span class="font-bold text-neutral-800 dark:text-neutral-200 block mb-1">Option 1: Upload or Choose Resume Document</span>
                  <span class="text-[11px] text-neutral-500">Select PDF, TXT, Markdown, or JSON resume files</span>
                </div>
                <input
                  type="file"
                  accept=".pdf,.txt,.md,.json,.doc,.docx"
                  (change)="onParseResumeFileSelected($event)"
                  class="block w-full text-xs text-neutral-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-600 file:text-white hover:file:bg-emerald-500 cursor-pointer"
                />
                @if (uploadedResumeFileName()) {
                  <span class="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <mat-icon class="!w-3.5 !h-3.5 !text-sm">description</mat-icon> Selected: {{ uploadedResumeFileName() }}
                  </span>
                }
              </div>

              <!-- Option 2: Paste Plain Text -->
              <div class="space-y-2 text-xs">
                <span class="font-bold text-neutral-800 dark:text-neutral-200 block">Option 2: Paste Resume Text Directly</span>
                <textarea
                  [ngModel]="pastedResumeText()"
                  (ngModelChange)="pastedResumeText.set($event)"
                  rows="3"
                  placeholder="Paste raw resume text here..."
                  class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-950 font-mono text-xs text-neutral-900 dark:text-white"
                ></textarea>
              </div>
            </div>

            @if (parseError()) {
              <div class="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-mono font-bold flex items-center gap-2">
                <mat-icon class="!w-4 !h-4 !text-base">error_outline</mat-icon>
                <span>{{ parseError() }}</span>
              </div>
            }

            <div class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <div class="text-[11px] text-neutral-500 flex items-center gap-1.5">
                <mat-icon class="!w-4 !h-4 !text-base text-blue-500">verified</mat-icon>
                Review and approve extracted data before updating admin tabs.
              </div>

              <button
                type="button"
                (click)="triggerResumeParsing()"
                [disabled]="isParsingResume() || (!pastedResumeText().trim() && !uploadedResumeFilePayload())"
                class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all cursor-pointer shadow-md disabled:opacity-50 flex items-center gap-2 w-full sm:w-auto justify-center"
              >
                @if (isParsingResume()) {
                  <mat-icon class="animate-spin !w-4 !h-4 !text-base">sync</mat-icon>
                  <span>AI Parsing Resume...</span>
                } @else {
                  <mat-icon class="!w-4 !h-4 !text-base">psychology</mat-icon>
                  <span>Parse Resume with AI</span>
                }
              </button>
            </div>
          </div>

          <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            <!-- Left Column: Photo & Resume Upload Cards -->
            <div class="lg:col-span-4 space-y-6">
              
              <!-- PROFILE PHOTO CARD -->
              <div class="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4 shadow-sm">
                <h4 class="font-bold text-sm text-neutral-900 dark:text-neutral-100 uppercase tracking-wider flex items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-2">
                  <mat-icon class="text-emerald-500 !w-4 !h-4 !text-base">camera_alt</mat-icon>
                  Profile Photo (Avatar)
                </h4>

                <!-- Preview Thumbnail -->
                <div class="relative group mx-auto w-40 h-40 rounded-2xl overflow-hidden border-2 border-dashed border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 flex flex-col items-center justify-center">
                  @if (profileForm.get('avatarUrl')?.value) {
                    <img
                      [src]="profileForm.get('avatarUrl')?.value"
                      alt="Avatar Preview"
                      class="w-full h-full object-cover"
                      referrerpolicy="no-referrer"
                    />
                  } @else {
                    <mat-icon class="text-neutral-400 !w-10 !h-10 !text-4xl">person</mat-icon>
                    <span class="text-[10px] text-neutral-400 font-bold uppercase mt-1">No Image</span>
                  }
                </div>

                <!-- Upload File Control -->
                <div class="space-y-2">
                  <label for="avatar-file-input" class="block text-xs font-bold text-neutral-700 dark:text-neutral-300">
                    Upload Photo File (JPG / PNG)
                  </label>
                  <input
                    id="avatar-file-input"
                    type="file"
                    accept="image/*"
                    (change)="onAvatarFileSelected($event)"
                    class="block w-full text-xs text-neutral-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-500/10 file:text-emerald-600 hover:file:bg-emerald-500/20 cursor-pointer"
                  />
                </div>

                <div class="space-y-1">
                  <label for="avatar-url-input" class="block text-[11px] font-bold text-neutral-500 uppercase">Or Image URL</label>
                  <input
                    id="avatar-url-input"
                    type="text"
                    formControlName="avatarUrl"
                    placeholder="https://images.unsplash.com/photo-..."
                    class="w-full p-2.5 text-xs rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-neutral-900 dark:text-white"
                  />
                </div>
              </div>

              <!-- RESUME UPLOAD CARD -->
              <div class="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4 shadow-sm">
                <div class="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-2">
                  <h4 class="font-bold text-sm text-neutral-900 dark:text-neutral-100 uppercase tracking-wider flex items-center gap-2">
                    <mat-icon class="text-emerald-500 !w-4 !h-4 !text-base">picture_as_pdf</mat-icon>
                    Resume File & Download Link
                  </h4>
                  <span class="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[10px] font-bold uppercase">
                    PDF Supported
                  </span>
                </div>

                <p class="text-xs text-neutral-500">Upload a PDF resume file directly or paste a hosted link to enable instant resume downloads across the site.</p>

                <!-- File Upload -->
                <div class="space-y-2">
                  <label for="resume-file-input" class="block text-xs font-bold text-neutral-700 dark:text-neutral-300">
                    Upload Resume Document (PDF)
                  </label>
                  <input
                    id="resume-file-input"
                    type="file"
                    accept=".pdf,application/pdf"
                    (change)="onResumeFileSelected($event)"
                    class="block w-full text-xs text-neutral-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-500/10 file:text-blue-600 hover:file:bg-blue-500/20 cursor-pointer"
                  />
                </div>

                <div class="space-y-1">
                  <label for="resume-url-input" class="block text-[11px] font-bold text-neutral-500 uppercase">Or Resume URL / Link</label>
                  <input
                    id="resume-url-input"
                    type="text"
                    formControlName="resumeUrl"
                    placeholder="/resume.pdf or https://drive.google.com/..."
                    class="w-full p-2.5 text-xs rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-neutral-900 dark:text-white"
                  />
                </div>

                <!-- Action Button Preview -->
                @if (profileForm.get('resumeUrl')?.value) {
                  <a
                    [href]="profileForm.get('resumeUrl')?.value"
                    target="_blank"
                    class="w-full py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border border-neutral-200 dark:border-neutral-700"
                  >
                    <mat-icon class="!w-4 !h-4 !text-base text-emerald-500">open_in_new</mat-icon>
                    Test / Preview Uploaded Resume
                  </a>
                }
              </div>

            </div>

            <!-- Right Column: Below Photo Information -->
            <div class="lg:col-span-8 p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-5 shadow-sm">
              
              <h4 class="font-bold text-sm text-neutral-900 dark:text-neutral-100 uppercase tracking-wider flex items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-3">
                <mat-icon class="text-emerald-500 !w-5 !h-5 !text-xl">badge</mat-icon>
                Below Photo & Personal Profile Information
              </h4>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label for="prof-name" class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Full Name *</label>
                  <input id="prof-name" type="text" formControlName="name" placeholder="e.g. Aditya Mahajan" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-bold text-neutral-900 dark:text-white" />
                </div>
                <div>
                  <label for="prof-title" class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Professional Title / Role *</label>
                  <input id="prof-title" type="text" formControlName="title" placeholder="e.g. Senior Full Stack & AI Systems Engineer" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-bold text-neutral-900 dark:text-white" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label for="prof-location" class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Location *</label>
                  <input id="prof-location" type="text" formControlName="location" placeholder="e.g. San Francisco, CA" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white" />
                </div>
                <div>
                  <label for="prof-bio" class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Short Tagline Bio *</label>
                  <input id="prof-bio" type="text" formControlName="bio" placeholder="e.g. Architecting high-throughput distributed microservices..." class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white" />
                </div>
              </div>

              <div class="space-y-4 text-xs">
                <div>
                  <label for="prof-summary" class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Professional Summary *</label>
                  <textarea id="prof-summary" formControlName="summary" rows="3" placeholder="Detailed career summary..." class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 leading-relaxed text-neutral-900 dark:text-white"></textarea>
                </div>

                <div>
                  <label for="prof-journey" class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Engineering Journey *</label>
                  <textarea id="prof-journey" formControlName="journey" rows="3" placeholder="Evolution from Java engineer to distributed systems & AI agent architect..." class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 leading-relaxed text-neutral-900 dark:text-white"></textarea>
                </div>

                <div>
                  <label for="prof-goals" class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Career Goals & Vision *</label>
                  <textarea id="prof-goals" formControlName="careerGoals" rows="2" placeholder="Democratizing system design knowledge and building autonomous AI engines..." class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 leading-relaxed text-neutral-900 dark:text-white"></textarea>
                </div>
              </div>

              <!-- Social Links Form Group -->
              <div class="space-y-3 pt-3 border-t border-neutral-200 dark:border-neutral-800" formGroupName="social">
                <h5 class="font-bold text-xs text-neutral-900 dark:text-neutral-100 uppercase tracking-wider flex items-center gap-1.5">
                  <mat-icon class="text-blue-500 !w-4 !h-4 !text-base">share</mat-icon>
                  Social Profiles & Contact Channels
                </h5>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label for="social-github" class="block font-bold mb-1 text-neutral-500 uppercase text-[10px]">GitHub URL</label>
                    <input id="social-github" type="text" formControlName="github" placeholder="https://github.com/username" class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
                  </div>
                  <div>
                    <label for="social-linkedin" class="block font-bold mb-1 text-neutral-500 uppercase text-[10px]">LinkedIn URL</label>
                    <input id="social-linkedin" type="text" formControlName="linkedin" placeholder="https://linkedin.com/in/username" class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
                  </div>
                  <div>
                    <label for="social-twitter" class="block font-bold mb-1 text-neutral-500 uppercase text-[10px]">Twitter / X URL</label>
                    <input id="social-twitter" type="text" formControlName="twitter" placeholder="https://x.com/username" class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
                  </div>
                  <div>
                    <label for="social-email" class="block font-bold mb-1 text-neutral-500 uppercase text-[10px]">Contact Email</label>
                    <input id="social-email" type="email" formControlName="email" placeholder="email@example.com" class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
                  </div>
                </div>
              </div>

              <div class="flex justify-end pt-3 border-t border-neutral-200 dark:border-neutral-800">
                <button
                  type="submit"
                  [disabled]="profileForm.invalid || isSavingProfile()"
                  class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all cursor-pointer shadow-md disabled:opacity-50 flex items-center gap-2"
                >
                  <mat-icon class="!w-4 !h-4 !text-base">save</mat-icon>
                  Save All Profile Changes
                </button>
              </div>

            </div>

          </form>

        </div>
      }

      <!-- TAB 2: ARTICLES CRUD -->
      @if (activeTab() === 'articles') {
        <div class="space-y-6">
          
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-xl font-bold text-neutral-900 dark:text-neutral-100">Study Notes & Knowledge Base Articles</h3>
              <p class="text-xs text-neutral-500">Create, edit, publish, or remove technical articles with full Markdown support.</p>
            </div>
            <button
              (click)="openArticleEditor()"
              class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
            >
              <mat-icon class="!w-4 !h-4 !text-base">add</mat-icon> Create New Article
            </button>
          </div>

          <!-- Article Form Modal / Configurable Markdown Editor -->
          @if (showArticleModal()) {
            <div class="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xl space-y-6">
              <div class="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
                <h4 class="font-bold text-base text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                  <mat-icon class="text-emerald-500">article</mat-icon>
                  {{ editingArticleId() ? 'Edit Article' : 'Create New Article' }}
                </h4>
                <button (click)="showArticleModal.set(false)" class="text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
                  <mat-icon>close</mat-icon>
                </button>
              </div>

              <form [formGroup]="articleForm" (ngSubmit)="saveArticle()" class="space-y-4 text-xs">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label for="art-title" class="block font-semibold mb-1">Title *</label>
                    <input id="art-title" type="text" formControlName="title" (input)="onTitleInput()" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-bold" />
                  </div>
                  <div>
                    <label for="art-slug" class="block font-semibold mb-1">Slug *</label>
                    <input id="art-slug" type="text" formControlName="slug" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label for="art-subcategory" class="block font-semibold mb-1">Subcategory</label>
                    <select id="art-subcategory" formControlName="subcategoryId" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950">
                      @for (sub of studyService.subcategories(); track sub.id) {
                        <option [value]="sub.id">{{ sub.name }}</option>
                      }
                    </select>
                  </div>
                  <div>
                    <label for="art-seq" class="block font-semibold mb-1">Sequence #</label>
                    <input id="art-seq" type="number" formControlName="sequenceNumber" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
                  </div>
                  <div>
                    <label for="art-difficulty" class="block font-semibold mb-1">Difficulty</label>
                    <select id="art-difficulty" formControlName="difficulty" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950">
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label for="art-desc" class="block font-semibold mb-1">Short Description</label>
                  <input id="art-desc" type="text" formControlName="description" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950" />
                </div>

                <!-- CONFIGURABLE MARKDOWN BODY SECTION WITH FORMATTING TOOLBAR & PREVIEW -->
                <div class="space-y-2 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 bg-neutral-50 dark:bg-neutral-950">
                  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-2">
                    <span class="font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <mat-icon class="text-emerald-500 !w-4 !h-4 !text-base">code</mat-icon>
                      Markdown Content Body Configuration
                    </span>

                    <div class="flex items-center gap-1 bg-white dark:bg-neutral-900 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800">
                      <button
                        type="button"
                        (click)="previewMarkdown.set(false)"
                        [class]="!previewMarkdown() ? 'bg-emerald-600 text-white' : 'text-neutral-500'"
                        class="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer"
                      >
                        Code Editor
                      </button>
                      <button
                        type="button"
                        (click)="previewMarkdown.set(true)"
                        [class]="previewMarkdown() ? 'bg-emerald-600 text-white' : 'text-neutral-500'"
                        class="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer"
                      >
                        Live Preview
                      </button>
                    </div>
                  </div>

                  @if (!previewMarkdown()) {
                    <div class="flex flex-wrap items-center gap-1.5 pt-1 pb-2 font-mono text-[10px]">
                      <span class="text-neutral-400 font-bold uppercase mr-1">Insert Snippet:</span>
                      <button type="button" (click)="insertMarkdownSnippet('## Section Heading\n\n')" class="px-2 py-1 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-emerald-500 text-neutral-800 dark:text-neutral-200 font-bold">
                        H2
                      </button>
                      <button type="button" (click)="insertMarkdownSnippet('**bold text**')" class="px-2 py-1 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-emerald-500 text-neutral-800 dark:text-neutral-200 font-bold">
                        Bold
                      </button>
                      <button type="button" (click)="insertMarkdownSnippet('\n\`\`\`typescript\n// Code snippet here\nconst server = express();\n\`\`\`\n')" class="px-2 py-1 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-emerald-500 text-neutral-800 dark:text-neutral-200 font-bold">
                        Code Block
                      </button>
                      <button type="button" (click)="insertMarkdownSnippet('\n> 💡 **Architectural Note:** Key consideration for high throughput.\n')" class="px-2 py-1 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-emerald-500 text-neutral-800 dark:text-neutral-200 font-bold">
                        Callout
                      </button>
                    </div>

                    <textarea
                      rows="12"
                      formControlName="content"
                      placeholder="Write markdown article content body here..."
                      class="w-full p-3 font-mono text-xs rounded-xl border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white leading-relaxed"
                    ></textarea>
                  } @else {
                    <div class="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 min-h-[300px] max-h-[500px] overflow-y-auto prose prose-neutral dark:prose-invert max-w-none text-xs" [innerHTML]="getSanitizedMarkdownPreview()"></div>
                  }
                </div>

                <div class="flex justify-end gap-2 pt-2">
                  <button type="button" (click)="showArticleModal.set(false)" class="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 font-bold">Cancel</button>
                  <button type="submit" [disabled]="articleForm.invalid" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer shadow-md">
                    Save Article
                  </button>
                </div>
              </form>
            </div>
          }

          <!-- Article List Cards -->
          <div class="space-y-3">
            @for (art of studyService.articles(); track art.id) {
              <div class="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-4">
                <div class="space-y-1">
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-xs font-bold text-emerald-500">#0{{ art.sequenceNumber }}</span>
                    <h4 class="font-bold text-sm text-neutral-900 dark:text-neutral-100">{{ art.title }}</h4>
                    <span class="text-[10px] px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-500">{{ art.difficulty }}</span>
                  </div>
                  <p class="text-xs text-neutral-500 line-clamp-1">{{ art.description }}</p>
                </div>

                <div class="flex items-center gap-2">
                  <button (click)="editArticle(art)" class="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:text-emerald-500 transition-colors" title="Edit Article">
                    <mat-icon class="!w-4 !h-4 !text-base">edit</mat-icon>
                  </button>
                  <button (click)="promptDeleteArticle(art)" class="p-2 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-colors" title="Delete Article">
                    <mat-icon class="!w-4 !h-4 !text-base">delete</mat-icon>
                  </button>
                </div>
              </div>
            }
          </div>

        </div>
      }

      <!-- TAB 3: TAXONOMY (CATEGORIES & SUBCATEGORIES) -->
      @if (activeTab() === 'taxonomy') {
        <div class="space-y-6">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            <!-- Categories Column -->
            <div class="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4 shadow-sm">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-base text-neutral-900 dark:text-neutral-100">Categories</h3>
                <button
                  (click)="openCategoryModal()"
                  class="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer hover:bg-emerald-500 transition-all flex items-center gap-1"
                >
                  <mat-icon class="!w-4 !h-4 !text-base">add</mat-icon> Add Category
                </button>
              </div>

              @if (showCategoryModal()) {
                <form [formGroup]="categoryForm" (ngSubmit)="saveCategory()" class="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-3 text-xs">
                  <div>
                    <label for="cat-name-input" class="block font-bold mb-1">Category Name *</label>
                    <input id="cat-name-input" type="text" formControlName="name" class="w-full p-2 rounded-lg border bg-white dark:bg-neutral-900" />
                  </div>
                  <div>
                    <label for="cat-slug-input" class="block font-bold mb-1">Slug *</label>
                    <input id="cat-slug-input" type="text" formControlName="slug" class="w-full p-2 rounded-lg border bg-white dark:bg-neutral-900 font-mono" />
                  </div>
                  <div class="flex justify-end gap-2 pt-1">
                    <button type="button" (click)="showCategoryModal.set(false)" class="px-3 py-1 rounded border">Cancel</button>
                    <button type="submit" [disabled]="categoryForm.invalid" class="px-4 py-1 rounded bg-emerald-600 text-white font-bold">Save</button>
                  </div>
                </form>
              }

              <div class="space-y-2">
                @for (cat of studyService.categories(); track cat.id) {
                  <div class="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs">
                    <div>
                      <span class="font-bold text-neutral-900 dark:text-neutral-100 block">{{ cat.name }}</span>
                      <span class="font-mono text-[10px] text-neutral-400">{{ cat.slug }}</span>
                    </div>
                    <div class="flex items-center gap-1">
                      <button (click)="editCategory(cat)" class="p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                        <mat-icon class="!w-4 !h-4 !text-base">edit</mat-icon>
                      </button>
                      <button (click)="promptDeleteCategory(cat)" class="p-1.5 rounded hover:bg-rose-500/20 text-rose-500">
                        <mat-icon class="!w-4 !h-4 !text-base">delete</mat-icon>
                      </button>
                    </div>
                  </div>
                }
              </div>
            </div>

            <!-- Subcategories Column -->
            <div class="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4 shadow-sm">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-base text-neutral-900 dark:text-neutral-100">Subcategories</h3>
                <button
                  (click)="openSubcategoryModal()"
                  class="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer hover:bg-emerald-500 transition-all flex items-center gap-1"
                >
                  <mat-icon class="!w-4 !h-4 !text-base">add</mat-icon> Add Subcategory
                </button>
              </div>

              @if (showSubcategoryModal()) {
                <form [formGroup]="subcategoryForm" (ngSubmit)="saveSubcategory()" class="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-3 text-xs">
                  <div>
                    <label for="subcat-name-input" class="block font-bold mb-1">Subcategory Name *</label>
                    <input id="subcat-name-input" type="text" formControlName="name" class="w-full p-2 rounded-lg border bg-white dark:bg-neutral-900" />
                  </div>
                  <div>
                    <label for="subcat-slug-input" class="block font-bold mb-1">Slug *</label>
                    <input id="subcat-slug-input" type="text" formControlName="slug" class="w-full p-2 rounded-lg border bg-white dark:bg-neutral-900 font-mono" />
                  </div>
                  <div class="flex justify-end gap-2 pt-1">
                    <button type="button" (click)="showSubcategoryModal.set(false)" class="px-3 py-1 rounded border">Cancel</button>
                    <button type="submit" [disabled]="subcategoryForm.invalid" class="px-4 py-1 rounded bg-emerald-600 text-white font-bold">Save</button>
                  </div>
                </form>
              }

              <div class="space-y-2">
                @for (sub of studyService.subcategories(); track sub.id) {
                  <div class="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs">
                    <div>
                      <span class="font-bold text-neutral-900 dark:text-neutral-100 block">{{ sub.name }}</span>
                      <span class="font-mono text-[10px] text-neutral-400">{{ sub.slug }}</span>
                    </div>
                    <div class="flex items-center gap-1">
                      <button (click)="editSubcategory(sub)" class="p-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                        <mat-icon class="!w-4 !h-4 !text-base">edit</mat-icon>
                      </button>
                      <button (click)="promptDeleteSubcategory(sub)" class="p-1.5 rounded hover:bg-rose-500/20 text-rose-500">
                        <mat-icon class="!w-4 !h-4 !text-base">delete</mat-icon>
                      </button>
                    </div>
                  </div>
                }
              </div>
            </div>

          </div>
        </div>
      }

      <!-- TAB 4: EXPERIENCE -->
      @if (activeTab() === 'experience') {
        <div class="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-6 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-4">
            <div>
              <h3 class="font-bold text-neutral-900 dark:text-neutral-100 text-lg flex items-center gap-2">
                <mat-icon class="text-emerald-500">work</mat-icon>
                Professional Experience Management
              </h3>
              <p class="text-xs text-neutral-500">Manage career history, positions, responsibilities, and technical stacks.</p>
            </div>
            <button
              type="button"
              (click)="openAddExperience()"
              class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
            >
              <mat-icon class="!w-4 !h-4 !text-base">add</mat-icon> Add Experience
            </button>
          </div>

          <div class="space-y-4">
            @for (exp of experiences(); track exp.id) {
              <div class="p-5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-3">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-200/60 dark:border-neutral-800/60 pb-3">
                  <div>
                    <h4 class="font-black text-neutral-900 dark:text-white text-sm uppercase tracking-tight">{{ exp.role }}</h4>
                    <p class="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">{{ exp.company }} • <span class="text-neutral-500 dark:text-neutral-400 font-normal">{{ exp.location }}</span></p>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="px-2.5 py-1 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 text-[10px] font-mono font-bold uppercase">
                      {{ exp.duration }}
                    </span>
                    <button
                      type="button"
                      (click)="openEditExperience(exp)"
                      class="p-1.5 rounded-lg bg-neutral-200/60 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors"
                      title="Edit Experience"
                    >
                      <mat-icon class="!w-4 !h-4 !text-base">edit</mat-icon>
                    </button>
                    <button
                      type="button"
                      (click)="promptDeleteExperience(exp)"
                      class="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 transition-colors"
                      title="Delete Experience"
                    >
                      <mat-icon class="!w-4 !h-4 !text-base">delete</mat-icon>
                    </button>
                  </div>
                </div>

                <ul class="space-y-1 text-xs text-neutral-600 dark:text-neutral-300">
                  @for (resp of exp.responsibilities; track resp) {
                    <li class="flex items-start gap-2">
                      <span class="text-emerald-500 font-bold">•</span>
                      <span>{{ resp }}</span>
                    </li>
                  }
                </ul>

                <div class="flex flex-wrap gap-1 pt-1">
                  @for (tech of exp.technologies; track tech) {
                    <span class="px-2 py-0.5 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 text-[10px] font-mono font-bold">
                      {{ tech }}
                    </span>
                  }
                </div>
              </div>
            } @empty {
              <div class="p-8 text-center text-xs text-neutral-400 border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-xl">
                No experience entries found. Click "Add Experience" above to create one.
              </div>
            }
          </div>
        </div>
      }

      <!-- TAB 5: PROJECTS -->
      @if (activeTab() === 'projects') {
        <div class="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-6 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-4">
            <div>
              <h3 class="font-bold text-neutral-900 dark:text-neutral-100 text-lg flex items-center gap-2">
                <mat-icon class="text-emerald-500">folder_special</mat-icon>
                Projects Portfolio Management
              </h3>
              <p class="text-xs text-neutral-500">Add, edit, or remove software projects shown on the Projects page.</p>
            </div>
            <button
              type="button"
              (click)="openAddProject()"
              class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
            >
              <mat-icon class="!w-4 !h-4 !text-base">add</mat-icon> Add Project
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            @for (proj of projectsList(); track proj.id) {
              <div class="p-5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-3 flex flex-col justify-between">
                <div class="space-y-2">
                  <div class="flex items-center justify-between gap-2 border-b border-neutral-200/60 dark:border-neutral-800/60 pb-2">
                    <span class="px-2 py-0.5 rounded bg-black text-white text-[10px] font-mono font-bold uppercase">
                      {{ proj.category }}
                    </span>
                    <div class="flex items-center gap-1.5">
                      <button
                        type="button"
                        (click)="openEditProject(proj)"
                        class="p-1 rounded-lg bg-neutral-200/60 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors"
                        title="Edit Project"
                      >
                        <mat-icon class="!w-4 !h-4 !text-base">edit</mat-icon>
                      </button>
                      <button
                        type="button"
                        (click)="promptDeleteProject(proj)"
                        class="p-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 transition-colors"
                        title="Delete Project"
                      >
                        <mat-icon class="!w-4 !h-4 !text-base">delete</mat-icon>
                      </button>
                    </div>
                  </div>

                  <div class="flex items-start gap-3">
                    @if (proj.image) {
                      <img [src]="proj.image" [alt]="proj.title" class="w-16 h-16 rounded-lg object-cover shrink-0 border border-neutral-200 dark:border-neutral-800" referrerpolicy="no-referrer" />
                    }
                    <div class="space-y-1">
                      <h4 class="font-black text-neutral-900 dark:text-white text-sm uppercase tracking-tight">{{ proj.title }}</h4>
                      <p class="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2">{{ proj.description }}</p>
                    </div>
                  </div>
                </div>

                <div class="pt-2 border-t border-neutral-200/60 dark:border-neutral-800/60 space-y-2">
                  <div class="flex flex-wrap gap-1">
                    @for (tech of proj.technologies; track tech) {
                      <span class="px-2 py-0.5 rounded bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 text-[10px] font-mono font-bold">
                        {{ tech }}
                      </span>
                    }
                  </div>
                </div>
              </div>
            } @empty {
              <div class="col-span-2 p-8 text-center text-xs text-neutral-400 border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-xl">
                No projects found. Click "Add Project" above to create one.
              </div>
            }
          </div>
        </div>
      }

      <!-- TAB 6: SKILLS MATRIX -->
      @if (activeTab() === 'skills') {
        <div class="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-6 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-4">
            <div>
              <h3 class="font-bold text-neutral-900 dark:text-neutral-100 text-lg flex items-center gap-2">
                <mat-icon class="text-emerald-500">psychology</mat-icon>
                Skills Matrix Management
              </h3>
              <p class="text-xs text-neutral-500">Configure technical skill categories and individual skill proficiencies.</p>
            </div>
            <button
              type="button"
              (click)="openAddSkillCategory()"
              class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
            >
              <mat-icon class="!w-4 !h-4 !text-base">add</mat-icon> Add Skill Category
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            @for (cat of skillCategoriesList(); track cat.name; let catIndex = $index) {
              <div class="p-5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-4 flex flex-col justify-between">
                <div class="space-y-3">
                  <div class="flex items-center justify-between border-b border-neutral-200/60 dark:border-neutral-800/60 pb-2">
                    <h4 class="font-black text-neutral-900 dark:text-white text-base uppercase tracking-tight flex items-center gap-2">
                      <mat-icon class="text-emerald-500 !w-5 !h-5 !text-xl">code</mat-icon>
                      {{ cat.name }}
                    </h4>
                    <div class="flex items-center gap-1.5">
                      <button
                        type="button"
                        (click)="openAddSkill(catIndex)"
                        class="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold transition-colors flex items-center gap-1"
                      >
                        <mat-icon class="!w-3.5 !h-3.5 !text-sm">add</mat-icon> Add Skill
                      </button>
                      <button
                        type="button"
                        (click)="openEditSkillCategory(catIndex)"
                        class="p-1 rounded-lg bg-neutral-200/60 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors"
                        title="Rename Category"
                      >
                        <mat-icon class="!w-4 !h-4 !text-base">edit</mat-icon>
                      </button>
                      <button
                        type="button"
                        (click)="promptDeleteSkillCategory(catIndex)"
                        class="p-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 transition-colors"
                        title="Delete Category"
                      >
                        <mat-icon class="!w-4 !h-4 !text-base">delete</mat-icon>
                      </button>
                    </div>
                  </div>

                  <div class="space-y-2">
                    @for (sk of cat.skills; track sk.name; let skIndex = $index) {
                      <div class="p-2.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800/60 flex items-center justify-between gap-2 text-xs">
                        <div class="flex items-center gap-2">
                          <mat-icon class="!w-4 !h-4 !text-base text-emerald-500">{{ sk.icon || 'check_circle' }}</mat-icon>
                          <span class="font-bold text-neutral-900 dark:text-white uppercase">{{ sk.name }}</span>
                        </div>
                        <div class="flex items-center gap-3">
                          <span class="text-[10px] font-mono text-neutral-400">{{ sk.experience }}</span>
                          <span class="font-mono font-bold text-emerald-600 dark:text-emerald-400">{{ sk.level }}%</span>
                          <div class="flex items-center gap-1">
                            <button
                              type="button"
                              (click)="openEditSkill(catIndex, skIndex)"
                              class="p-0.5 text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
                              title="Edit Skill"
                            >
                              <mat-icon class="!w-3.5 !h-3.5 !text-sm">edit</mat-icon>
                            </button>
                            <button
                              type="button"
                              (click)="promptDeleteSkill(catIndex, skIndex)"
                              class="p-0.5 text-neutral-400 hover:text-rose-500 transition-colors"
                              title="Delete Skill"
                            >
                              <mat-icon class="!w-3.5 !h-3.5 !text-sm">delete</mat-icon>
                            </button>
                          </div>
                        </div>
                      </div>
                    } @empty {
                      <p class="text-xs text-neutral-400 italic p-2">No skills in this category yet.</p>
                    }
                  </div>
                </div>
              </div>
            } @empty {
              <div class="col-span-2 p-8 text-center text-xs text-neutral-400 border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-xl">
                No skill categories found. Click "Add Skill Category" above to create one.
              </div>
            }
          </div>
        </div>
      }

      <!-- TAB 7: ANALYTICS & METRICS -->
      @if (activeTab() === 'analytics') {
        <div class="space-y-8">
          
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-1">
              <span class="text-xs text-neutral-400 font-semibold uppercase">Total Articles</span>
              <p class="text-3xl font-extrabold text-neutral-900 dark:text-neutral-100 font-mono">{{ studyService.articles().length }}</p>
            </div>
            <div class="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-1">
              <span class="text-xs text-neutral-400 font-semibold uppercase">Total Page Views</span>
              <p class="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">{{ analytics()?.totalViews || 2450 }}</p>
            </div>
            <div class="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-1">
              <span class="text-xs text-neutral-400 font-semibold uppercase">Helpful Upvotes</span>
              <p class="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">{{ analytics()?.totalHelpful || 312 }}</p>
            </div>
            <div class="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-1">
              <span class="text-xs text-neutral-400 font-semibold uppercase">Newsletter Subscribers</span>
              <p class="text-3xl font-extrabold text-amber-500 font-mono">{{ subscribersList().length || 148 }}</p>
            </div>
          </div>

          <!-- SYSTEM METRICS CONFIGURATION CARD -->
          <div class="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <div>
                <h3 class="font-bold text-neutral-900 dark:text-neutral-100 text-base flex items-center gap-2">
                  <mat-icon class="text-emerald-500">tune</mat-icon>
                  Home Page System Metrics Configuration
                </h3>
                <p class="text-xs text-neutral-500">Configure key highlight metrics displayed on the Home page grid.</p>
              </div>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  (click)="addMetric()"
                  class="px-3.5 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <mat-icon class="!w-4 !h-4 !text-base text-emerald-500">add</mat-icon>
                  Add Metric
                </button>
                <button
                  type="button"
                  (click)="saveMetrics()"
                  [disabled]="isSavingMetrics()"
                  class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
                >
                  <mat-icon class="!w-4 !h-4 !text-base">save</mat-icon>
                  {{ isSavingMetrics() ? 'Saving...' : 'Save Metrics' }}
                </button>
              </div>
            </div>

            @if (metricsSuccess()) {
              <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold flex items-center gap-2">
                <mat-icon class="!w-4 !h-4 !text-base">check_circle</mat-icon>
                Metrics updated successfully! They are now live on the Home page.
              </div>
            }

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              @for (metric of portfolioMetrics(); track $index) {
                <div class="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2 relative group">
                  <div class="flex items-center justify-between border-b border-neutral-200/60 dark:border-neutral-800/60 pb-1.5">
                    <span class="text-[10px] font-mono font-bold uppercase text-neutral-400">METRIC #{{ $index + 1 }}</span>
                    <button
                      type="button"
                      (click)="promptRemoveMetric($index)"
                      class="text-neutral-400 hover:text-rose-500 transition-colors p-0.5 rounded"
                      title="Remove metric"
                    >
                      <mat-icon class="!w-3.5 !h-3.5 !text-sm">delete</mat-icon>
                    </button>
                  </div>
                  <div class="space-y-1">
                    <label [for]="'metric-val-' + $index" class="block text-[10px] font-bold uppercase text-neutral-500">Value</label>
                    <input
                      [id]="'metric-val-' + $index"
                      type="text"
                      [(ngModel)]="metric.value"
                      placeholder="e.g. 100K QPS"
                      class="w-full p-2 text-xs font-mono font-bold rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white"
                    />
                  </div>
                  <div class="space-y-1">
                    <label [for]="'metric-lbl-' + $index" class="block text-[10px] font-bold uppercase text-neutral-500">Label</label>
                    <input
                      [id]="'metric-lbl-' + $index"
                      type="text"
                      [(ngModel)]="metric.label"
                      placeholder="e.g. Peak Throughput"
                      class="w-full p-2 text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white"
                    />
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }

      <!-- TAB 8: MESSAGES (CONTACT INQUIRIES CRUD) -->
      @if (activeTab() === 'messages') {
        <div class="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4 shadow-sm">
          <div class="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
            <div>
              <h3 class="font-bold text-base text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <mat-icon class="text-indigo-500">forum</mat-icon>
                Contact Form Messages & Inquiries
              </h3>
              <p class="text-xs text-neutral-500">View user contact submissions received from the Contact page.</p>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-500 font-mono font-bold text-xs">
              {{ contactMessages().length }} Total Messages
            </span>
          </div>

          <div class="space-y-3">
            @for (msg of contactMessages(); track msg.id) {
              <div class="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-xs text-neutral-900 dark:text-white">{{ msg.name }}</span>
                    <span class="text-xs text-neutral-500 font-mono">&lt;{{ msg.email }}&gt;</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-[10px] font-mono text-neutral-400">{{ msg.createdAt }}</span>
                    <button
                      (click)="promptDeleteMessage(msg)"
                      class="p-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 transition-colors"
                      title="Delete Message"
                    >
                      <mat-icon class="!w-4 !h-4 !text-base">delete</mat-icon>
                    </button>
                  </div>
                </div>
                <p class="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">{{ msg.subject }}</p>
                <p class="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-line bg-white dark:bg-neutral-900 p-3 rounded-lg border border-neutral-200 dark:border-neutral-800">
                  {{ msg.message }}
                </p>
              </div>
            } @empty {
              <div class="p-8 text-center text-xs text-neutral-400 border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-xl">
                No contact messages received yet.
              </div>
            }
          </div>
        </div>
      }

      <!-- TAB 9: SUBSCRIBERS -->
      @if (activeTab() === 'subscribers') {
        <div class="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4 shadow-sm">
          <div class="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
            <div>
              <h3 class="font-bold text-base text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <mat-icon class="text-amber-500">mark_email_read</mat-icon>
                Newsletter Subscriber List
              </h3>
              <p class="text-xs text-neutral-500">Manage technical newsletter subscribers and export email lists.</p>
            </div>
            <button (click)="downloadSubscribersCsv()" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer hover:bg-emerald-500 transition-all flex items-center gap-1 shadow-sm">
              <mat-icon class="!w-4 !h-4 !text-base">download</mat-icon> Export CSV
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs text-neutral-600 dark:text-neutral-400">
              <thead class="border-b border-neutral-200 dark:border-neutral-800 text-neutral-400 font-semibold uppercase">
                <tr>
                  <th class="py-2">Email Address</th>
                  <th class="py-2">Subscribed Date</th>
                  <th class="py-2">Status</th>
                  <th class="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-100 dark:divide-neutral-800">
                @for (sub of subscribersList(); track sub.id || sub.email) {
                  <tr>
                    <td class="py-3 font-medium text-neutral-900 dark:text-neutral-100 font-mono">{{ sub.email }}</td>
                    <td class="py-3 font-mono text-neutral-400">{{ sub.subscribedAt || sub.createdAt }}</td>
                    <td class="py-3"><span class="text-emerald-500 font-bold">Active</span></td>
                    <td class="py-3 text-right">
                      <button
                        (click)="promptDeleteSubscriber(sub)"
                        class="p-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 transition-colors"
                        title="Remove Subscriber"
                      >
                        <mat-icon class="!w-4 !h-4 !text-base">delete</mat-icon>
                      </button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="4" class="py-8 text-center text-xs text-neutral-400">
                      No newsletter subscribers yet.
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- SHARED REUSABLE CONFIRMATION MODAL -->
      <app-confirm-modal
        [isOpen]="confirmModalState().isOpen"
        [title]="confirmModalState().title"
        [subtitle]="confirmModalState().subtitle || ''"
        [message]="confirmModalState().message"
        [confirmText]="confirmModalState().confirmText || 'Confirm Delete'"
        [cancelText]="'Cancel'"
        [danger]="true"
        (confirmed)="executeConfirmAction()"
        (cancelled)="closeConfirmModal()"
      ></app-confirm-modal>

      <!-- EXPERIENCE MODAL -->
      @if (showExperienceModal()) {
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl my-8">
            <div class="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <h3 class="font-bold text-base text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <mat-icon class="text-emerald-500">work</mat-icon>
                {{ editingExpId() ? 'Edit Experience' : 'Add New Experience' }}
              </h3>
              <button type="button" (click)="showExperienceModal.set(false)" class="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200">
                <mat-icon class="!w-5 !h-5 !text-xl">close</mat-icon>
              </button>
            </div>

            <form [formGroup]="experienceForm" (ngSubmit)="saveExperience()" class="space-y-4 text-xs">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="exp-company" class="block font-semibold mb-1">Company Name *</label>
                  <input id="exp-company" type="text" formControlName="company" placeholder="e.g. Apex Cloud Systems" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-bold" />
                </div>
                <div>
                  <label for="exp-role" class="block font-semibold mb-1">Role Title *</label>
                  <input id="exp-role" type="text" formControlName="role" placeholder="e.g. Senior Software Architect" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-bold" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="exp-duration" class="block font-semibold mb-1">Duration *</label>
                  <input id="exp-duration" type="text" formControlName="duration" placeholder="e.g. 2022 - Present" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
                </div>
                <div>
                  <label for="exp-location" class="block font-semibold mb-1">Location *</label>
                  <input id="exp-location" type="text" formControlName="location" placeholder="e.g. San Francisco, CA (Remote)" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950" />
                </div>
              </div>

              <div>
                <label for="exp-resp" class="block font-semibold mb-1">Responsibilities (One bullet per line) *</label>
                <textarea id="exp-resp" formControlName="responsibilities" rows="4" placeholder="Architected microservices with 99.99% availability&#10;Led team of 6 engineers migrating legacy monolith" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 leading-relaxed"></textarea>
              </div>

              <div>
                <label for="exp-tech" class="block font-semibold mb-1">Technologies (Comma-separated) *</label>
                <input id="exp-tech" type="text" formControlName="technologies" placeholder="e.g. Java, Spring Boot, Angular, Docker, Kubernetes" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
              </div>

              <div class="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                <button type="button" (click)="showExperienceModal.set(false)" class="px-4 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 font-bold">
                  Cancel
                </button>
                <button type="submit" [disabled]="experienceForm.invalid" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer disabled:opacity-50">
                  Save Experience
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- PROJECT MODAL -->
      @if (showProjectModal()) {
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl my-8">
            <div class="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <h3 class="font-bold text-base text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <mat-icon class="text-emerald-500">folder_special</mat-icon>
                {{ editingProjId() ? 'Edit Project' : 'Add New Project' }}
              </h3>
              <button type="button" (click)="showProjectModal.set(false)" class="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200">
                <mat-icon class="!w-5 !h-5 !text-xl">close</mat-icon>
              </button>
            </div>

            <form [formGroup]="projectForm" (ngSubmit)="saveProject()" class="space-y-4 text-xs">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="proj-title" class="block font-semibold mb-1">Project Title *</label>
                  <input id="proj-title" type="text" formControlName="title" placeholder="e.g. NexLearn - Tech Study Platform" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-bold" />
                </div>
                <div>
                  <label for="proj-category" class="block font-semibold mb-1">Category *</label>
                  <select id="proj-category" formControlName="category" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-bold">
                    <option value="Full Stack">Full Stack</option>
                    <option value="Infrastructure">Infrastructure</option>
                    <option value="AI & Agents">AI & Agents</option>
                    <option value="Backend System">Backend System</option>
                  </select>
                </div>
              </div>

              <div>
                <label for="proj-desc" class="block font-semibold mb-1">Description *</label>
                <textarea id="proj-desc" formControlName="description" rows="3" placeholder="Brief explanation of project features and capabilities" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 leading-relaxed"></textarea>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="proj-img" class="block font-semibold mb-1">Image URL *</label>
                  <input id="proj-img" type="text" formControlName="image" placeholder="https://images.unsplash.com/photo-..." class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
                </div>
                <div>
                  <label for="proj-github" class="block font-semibold mb-1">GitHub URL *</label>
                  <input id="proj-github" type="text" formControlName="githubUrl" placeholder="https://github.com/username/repository" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
                </div>
              </div>

              <div>
                <label for="proj-arch" class="block font-semibold mb-1">Architecture Details (Optional Insight)</label>
                <textarea id="proj-arch" formControlName="architectureDetails" rows="2" placeholder="Express backend with Angular SSR, full-text client/server search..." class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono text-[11px]"></textarea>
              </div>

              <div>
                <label for="proj-tech" class="block font-semibold mb-1">Technologies (Comma-separated) *</label>
                <input id="proj-tech" type="text" formControlName="technologies" placeholder="e.g. Angular 21, Express, Tailwind CSS, Gemini AI, TypeScript" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
              </div>

              <div class="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                <button type="button" (click)="showProjectModal.set(false)" class="px-4 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 font-bold">
                  Cancel
                </button>
                <button type="submit" [disabled]="projectForm.invalid" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer disabled:opacity-50">
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- SKILL CATEGORY MODAL -->
      @if (showSkillCategoryModal()) {
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div class="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <h3 class="font-bold text-base text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <mat-icon class="text-emerald-500">code</mat-icon>
                {{ editingSkillCatIndex() !== null ? 'Edit Skill Category' : 'Add Skill Category' }}
              </h3>
              <button type="button" (click)="showSkillCategoryModal.set(false)" class="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200">
                <mat-icon class="!w-5 !h-5 !text-xl">close</mat-icon>
              </button>
            </div>

            <form [formGroup]="skillCategoryForm" (ngSubmit)="saveSkillCategory()" class="space-y-4 text-xs">
              <div>
                <label for="skcat-name" class="block font-semibold mb-1">Category Name *</label>
                <input id="skcat-name" type="text" formControlName="name" placeholder="e.g. Distributed Systems & Cloud" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-bold" />
              </div>

              <div class="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                <button type="button" (click)="showSkillCategoryModal.set(false)" class="px-4 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 font-bold">
                  Cancel
                </button>
                <button type="submit" [disabled]="skillCategoryForm.invalid" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer disabled:opacity-50">
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- SKILL ITEM MODAL -->
      @if (showSkillModal()) {
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div class="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <h3 class="font-bold text-base text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <mat-icon class="text-emerald-500">check_circle</mat-icon>
                {{ editingSkillIndex() !== null ? 'Edit Skill' : 'Add Skill' }}
              </h3>
              <button type="button" (click)="showSkillModal.set(false)" class="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200">
                <mat-icon class="!w-5 !h-5 !text-xl">close</mat-icon>
              </button>
            </div>

            <form [formGroup]="skillForm" (ngSubmit)="saveSkill()" class="space-y-4 text-xs">
              <div>
                <label for="sk-name" class="block font-semibold mb-1">Skill Name *</label>
                <input id="sk-name" type="text" formControlName="name" placeholder="e.g. Spring Boot" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-bold" />
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label for="sk-level" class="block font-semibold mb-1">Level % (0-100) *</label>
                  <input id="sk-level" type="number" formControlName="level" placeholder="90" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
                </div>
                <div>
                  <label for="sk-exp" class="block font-semibold mb-1">Experience *</label>
                  <input id="sk-exp" type="text" formControlName="experience" placeholder="e.g. 5 yrs" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950" />
                </div>
              </div>

              <div>
                <label for="sk-icon" class="block font-semibold mb-1">Material Icon Name *</label>
                <input id="sk-icon" type="text" formControlName="icon" placeholder="e.g. code, settings_suggest, storage" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
              </div>

              <div class="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                <button type="button" (click)="showSkillModal.set(false)" class="px-4 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 font-bold">
                  Cancel
                </button>
                <button type="submit" [disabled]="skillForm.invalid" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer disabled:opacity-50">
                  Save Skill
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- REUSABLE REVIEW & APPROVAL MODAL FOR PARSED RESUME -->
      @if (showResumeReviewModal() && parsedResumeData()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div class="w-full max-w-5xl max-h-[90vh] bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            
            <!-- Modal Header -->
            <div class="p-5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent">
              <div class="flex items-center gap-3">
                <div class="p-2.5 rounded-xl bg-emerald-600 text-white shadow">
                  <mat-icon class="!w-6 !h-6 !text-2xl">auto_awesome</mat-icon>
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <h3 class="text-lg font-extrabold text-neutral-900 dark:text-neutral-100">Review AI-Parsed Resume Data</h3>
                    <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold uppercase border border-emerald-500/30">
                      Awaiting Approval
                    </span>
                  </div>
                  <p class="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                    Review extracted information across tabs. Modify any text or items below before approving.
                  </p>
                </div>
              </div>

              <button (click)="showResumeReviewModal.set(false)" class="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <!-- Modal Tabs Bar -->
            <div class="flex items-center gap-2 px-5 py-3 bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 overflow-x-auto text-xs font-bold scrollbar-none">
              <button
                type="button"
                (click)="reviewActiveTab.set('profile')"
                [class]="reviewActiveTab() === 'profile' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800'"
                class="px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <mat-icon class="!w-4 !h-4 !text-base">person</mat-icon> Profile Info
              </button>

              <button
                type="button"
                (click)="reviewActiveTab.set('metrics')"
                [class]="reviewActiveTab() === 'metrics' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800'"
                class="px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <mat-icon class="!w-4 !h-4 !text-base">analytics</mat-icon>
                Metrics ({{ parsedResumeData()?.metrics?.length || 0 }})
              </button>

              <button
                type="button"
                (click)="reviewActiveTab.set('experience')"
                [class]="reviewActiveTab() === 'experience' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800'"
                class="px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <mat-icon class="!w-4 !h-4 !text-base">work</mat-icon>
                Work Experience ({{ parsedResumeData()?.experiences?.length || 0 }})
              </button>

              <button
                type="button"
                (click)="reviewActiveTab.set('projects')"
                [class]="reviewActiveTab() === 'projects' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800'"
                class="px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <mat-icon class="!w-4 !h-4 !text-base">folder_special</mat-icon>
                Projects ({{ parsedResumeData()?.projects?.length || 0 }})
              </button>

              <button
                type="button"
                (click)="reviewActiveTab.set('skills')"
                [class]="reviewActiveTab() === 'skills' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800'"
                class="px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <mat-icon class="!w-4 !h-4 !text-base">psychology</mat-icon>
                Skills Matrix ({{ parsedResumeData()?.skillCategories?.length || 0 }})
              </button>
            </div>

            <!-- Modal Body Content -->
            <div class="p-6 overflow-y-auto space-y-6 text-xs flex-1">
              
              <!-- Tab 1: Profile Info -->
              @if (reviewActiveTab() === 'profile' && parsedResumeData()?.profile; as prof) {
                <div class="space-y-4">
                  <h4 class="font-bold text-sm text-neutral-900 dark:text-neutral-100 flex items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-2">
                    <mat-icon class="text-emerald-500">badge</mat-icon> Extracted Personal & Professional Profile
                  </h4>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Candidate Name</span>
                      <input type="text" [(ngModel)]="prof.name" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-bold text-neutral-900 dark:text-white" />
                    </div>
                    <div>
                      <span class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Professional Title</span>
                      <input type="text" [(ngModel)]="prof.title" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-bold text-neutral-900 dark:text-white" />
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Location</span>
                      <input type="text" [(ngModel)]="prof.location" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white" />
                    </div>
                    <div>
                      <span class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Tagline Bio</span>
                      <input type="text" [(ngModel)]="prof.bio" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white" />
                    </div>
                  </div>

                  <div>
                    <span class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Executive Summary</span>
                    <textarea [(ngModel)]="prof.summary" rows="3" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white leading-relaxed"></textarea>
                  </div>

                  <div>
                    <span class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Career Journey</span>
                    <textarea [(ngModel)]="prof.journey" rows="2" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white leading-relaxed"></textarea>
                  </div>

                  <div>
                    <span class="block font-bold mb-1 text-neutral-700 dark:text-neutral-300">Career Vision / Goals</span>
                    <textarea [(ngModel)]="prof.careerGoals" rows="2" class="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-white leading-relaxed"></textarea>
                  </div>

                  @if (prof.social) {
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div>
                        <span class="block font-bold mb-1 text-neutral-500 uppercase text-[10px]">Email</span>
                        <input type="email" [(ngModel)]="prof.social.email" class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
                      </div>
                      <div>
                        <span class="block font-bold mb-1 text-neutral-500 uppercase text-[10px]">LinkedIn</span>
                        <input type="text" [(ngModel)]="prof.social.linkedin" class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 font-mono" />
                      </div>
                    </div>
                  }
                </div>
              }

              <!-- Tab 2: Metrics -->
              @if (reviewActiveTab() === 'metrics') {
                <div class="space-y-4">
                  <div class="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-2">
                    <h4 class="font-bold text-sm text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                      <mat-icon class="text-emerald-500">analytics</mat-icon> Key Resume Achievement Metrics
                    </h4>
                    <button type="button" (click)="addParsedMetric()" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer">
                      <mat-icon class="!w-3.5 !h-3.5 !text-sm">add</mat-icon> Add Metric
                    </button>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    @for (m of parsedResumeData()?.metrics; track $index) {
                      <div class="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-2 relative group">
                        <div class="flex items-center gap-2">
                          <input type="text" [(ngModel)]="m.value" placeholder="10+" class="w-24 p-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-mono font-bold text-center text-emerald-600 dark:text-emerald-400" />
                          <input type="text" [(ngModel)]="m.label" placeholder="Metric Label" class="flex-1 p-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-bold" />
                          <button type="button" (click)="removeParsedMetric($index)" class="p-1 rounded text-red-500 hover:bg-red-500/10 cursor-pointer">
                            <mat-icon class="!w-4 !h-4 !text-base">delete</mat-icon>
                          </button>
                        </div>
                      </div>
                    }
                  </div>
                </div>
              }

              <!-- Tab 3: Work Experience -->
              @if (reviewActiveTab() === 'experience') {
                <div class="space-y-4">
                  <div class="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-2">
                    <h4 class="font-bold text-sm text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                      <mat-icon class="text-emerald-500">work</mat-icon> Extracted Work History
                    </h4>
                  </div>

                  @for (exp of parsedResumeData()?.experiences; track exp.id || $index) {
                    <div class="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-3 relative">
                      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                          <span class="block font-bold text-[10px] text-neutral-500 uppercase mb-0.5">Role / Title</span>
                          <input type="text" [(ngModel)]="exp.role" class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-bold" />
                        </div>
                        <div>
                          <span class="block font-bold text-[10px] text-neutral-500 uppercase mb-0.5">Company</span>
                          <input type="text" [(ngModel)]="exp.company" class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-bold text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                          <span class="block font-bold text-[10px] text-neutral-500 uppercase mb-0.5">Duration</span>
                          <input type="text" [(ngModel)]="exp.duration" class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-mono" />
                        </div>
                        <div>
                          <span class="block font-bold text-[10px] text-neutral-500 uppercase mb-0.5">Location</span>
                          <input type="text" [(ngModel)]="exp.location" class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900" />
                        </div>
                      </div>

                      <div>
                        <span class="block font-bold text-[10px] text-neutral-500 uppercase mb-1">Responsibilities (One bullet per line)</span>
                        <textarea
                          [ngModel]="(exp.responsibilities || []).join('\n')"
                          (ngModelChange)="exp.responsibilities = $event.split('\n')"
                          rows="3"
                          class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 leading-relaxed font-sans"
                        ></textarea>
                      </div>

                      <div class="flex items-center justify-between pt-2 border-t border-neutral-200 dark:border-neutral-800">
                        <div class="flex-1 mr-4">
                          <span class="block font-bold text-[10px] text-neutral-500 uppercase mb-0.5">Technologies (comma separated)</span>
                          <input
                            [ngModel]="(exp.technologies || []).join(', ')"
                            (ngModelChange)="exp.technologies = splitTech($event)"
                            type="text"
                            class="w-full p-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-mono text-xs"
                          />
                        </div>
                        <button type="button" (click)="removeParsedExperience($index)" class="px-2.5 py-1.5 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 font-bold hover:bg-red-500/20 transition-all cursor-pointer flex items-center gap-1">
                          <mat-icon class="!w-4 !h-4 !text-base">delete</mat-icon> Remove Job
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }

              <!-- Tab 4: Projects -->
              @if (reviewActiveTab() === 'projects') {
                <div class="space-y-4">
                  <div class="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-2">
                    <h4 class="font-bold text-sm text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                      <mat-icon class="text-emerald-500">folder_special</mat-icon> Extracted Featured Projects
                    </h4>
                  </div>

                  @for (proj of parsedResumeData()?.projects; track proj.id || $index) {
                    <div class="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-3">
                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <span class="block font-bold text-[10px] text-neutral-500 uppercase mb-0.5">Project Title</span>
                          <input type="text" [(ngModel)]="proj.title" class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-bold" />
                        </div>
                        <div>
                          <span class="block font-bold text-[10px] text-neutral-500 uppercase mb-0.5">Category</span>
                          <input type="text" [(ngModel)]="proj.category" class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-bold text-emerald-600 dark:text-emerald-400" />
                        </div>
                      </div>

                      <div>
                        <span class="block font-bold text-[10px] text-neutral-500 uppercase mb-0.5">Description</span>
                        <textarea [(ngModel)]="proj.description" rows="2" class="w-full p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900"></textarea>
                      </div>

                      <div class="flex items-center justify-between pt-2 border-t border-neutral-200 dark:border-neutral-800">
                        <div class="flex-1 mr-4">
                          <span class="block font-bold text-[10px] text-neutral-500 uppercase mb-0.5">Technologies (comma separated)</span>
                          <input
                            [ngModel]="(proj.technologies || []).join(', ')"
                            (ngModelChange)="proj.technologies = splitTech($event)"
                            type="text"
                            class="w-full p-1.5 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-mono text-xs"
                          />
                        </div>
                        <button type="button" (click)="removeParsedProject($index)" class="px-2.5 py-1.5 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 font-bold hover:bg-red-500/20 transition-all cursor-pointer flex items-center gap-1">
                          <mat-icon class="!w-4 !h-4 !text-base">delete</mat-icon> Remove Project
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }

              <!-- Tab 5: Skills Matrix -->
              @if (reviewActiveTab() === 'skills') {
                <div class="space-y-4">
                  <div class="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-2">
                    <h4 class="font-bold text-sm text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                      <mat-icon class="text-emerald-500">psychology</mat-icon> Extracted Skill Categories
                    </h4>
                  </div>

                  @for (cat of parsedResumeData()?.skillCategories; track cat.name || $index) {
                    <div class="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-3">
                      <div class="flex items-center gap-3">
                        <input type="text" [(ngModel)]="cat.name" class="p-2 rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 font-bold text-xs" />
                        <span class="text-xs text-neutral-400 font-mono">({{ cat.skills.length }} skills extracted)</span>
                      </div>

                      <div class="flex flex-wrap gap-2">
                        @for (sk of cat.skills; track sk.name || $index) {
                          <div class="px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center gap-2 text-xs font-bold">
                            <span>{{ sk.name }}</span>
                            <span class="text-[10px] text-emerald-500 font-mono font-bold">{{ sk.level }}%</span>
                          </div>
                        }
                      </div>
                    </div>
                  }
                </div>
              }

            </div>

            <!-- Modal Footer -->
            <div class="p-5 border-t border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3 bg-neutral-50 dark:bg-neutral-950">
              <div class="text-xs text-neutral-500 flex items-center gap-1.5">
                <mat-icon class="text-emerald-500 !w-4 !h-4 !text-base">verified_user</mat-icon>
                Approving will update Profile, Experience, Projects, Metrics, & Skills tabs in real-time.
              </div>

              <div class="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  (click)="showResumeReviewModal.set(false)"
                  class="px-4 py-2.5 rounded-xl bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-bold text-xs transition-all cursor-pointer w-full sm:w-auto"
                >
                  Cancel / Discard
                </button>
                
                <button
                  type="button"
                  (click)="approveParsedResumeData()"
                  class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2 w-full sm:w-auto"
                >
                  <mat-icon class="!w-4 !h-4 !text-base">task_alt</mat-icon>
                  Approve & Apply to Portfolio
                </button>
              </div>
            </div>

          </div>
        </div>
      }

    </div>
  `
})
export class AdminComponent implements OnInit {
  public studyService = inject(StudyNotesService);
  private fb = inject(FormBuilder);
  private sanitizer = inject(DomSanitizer);
  private cdr = inject(ChangeDetectorRef);

  public activeTab = signal<'profile' | 'articles' | 'taxonomy' | 'experience' | 'projects' | 'skills' | 'analytics' | 'messages' | 'subscribers'>('profile');
  public analytics = signal<{ totalViews?: number; totalHelpful?: number } | null>(null);
  public subscribersList = signal<{ id: string; email: string; createdAt?: string; subscribedAt?: string }[]>([]);
  public contactMessages = signal<{ id: string; name: string; email: string; subject: string; message: string; createdAt: string }[]>([]);

  // Confirmation Modal State & Handlers
  public confirmModalState = signal<{
    isOpen: boolean;
    title: string;
    subtitle?: string;
    message: string;
    confirmText?: string;
    action: () => void;
  }>({
    isOpen: false,
    title: 'Confirm Delete',
    subtitle: 'Please verify your decision.',
    message: 'Are you sure you want to delete this item?',
    confirmText: 'Delete',
    action: () => {
      // Default noop action
    }
  });

  public closeConfirmModal(): void {
    this.confirmModalState.update(s => ({ ...s, isOpen: false }));
  }

  public executeConfirmAction(): void {
    const action = this.confirmModalState().action;
    if (action) {
      action();
    }
  }

  public promptDeleteArticle(art: Article): void {
    this.confirmModalState.set({
      isOpen: true,
      title: `Delete Article: "${art.title}"`,
      subtitle: `Slug: ${art.slug} • Difficulty: ${art.difficulty}`,
      message: `Are you sure you want to delete "${art.title}"? This will permanently remove the article and its associated comments/feedback from Firebase.`,
      confirmText: 'Delete Article',
      action: () => {
        this.studyService.deleteArticle(art.id).subscribe({
          next: () => {
            this.studyService.getArticles().subscribe(arts => this.studyService.articles.set(arts));
            this.closeConfirmModal();
          },
          error: (err) => {
            console.error('Delete article failed:', err);
            this.closeConfirmModal();
          }
        });
      }
    });
  }

  public promptDeleteCategory(cat: Category): void {
    this.confirmModalState.set({
      isOpen: true,
      title: `Delete Category: "${cat.name}"`,
      subtitle: `Slug: ${cat.slug}`,
      message: `Deleting category "${cat.name}" will also delete all associated subcategories and articles in Firebase. Are you sure?`,
      confirmText: 'Delete Category',
      action: () => {
        this.studyService.deleteCategory(cat.id).subscribe({
          next: () => {
            this.studyService.loadInitialData();
            this.closeConfirmModal();
          },
          error: () => this.closeConfirmModal()
        });
      }
    });
  }

  public promptDeleteSubcategory(sub: Subcategory): void {
    this.confirmModalState.set({
      isOpen: true,
      title: `Delete Subcategory: "${sub.name}"`,
      subtitle: `Slug: ${sub.slug}`,
      message: `Deleting subcategory "${sub.name}" will remove associated articles. Are you sure you want to proceed?`,
      confirmText: 'Delete Subcategory',
      action: () => {
        this.studyService.deleteSubcategory(sub.id).subscribe({
          next: () => {
            this.studyService.loadInitialData();
            this.closeConfirmModal();
          },
          error: () => this.closeConfirmModal()
        });
      }
    });
  }

  public promptDeleteExperience(exp: ExperienceItem): void {
    this.confirmModalState.set({
      isOpen: true,
      title: `Delete Experience Entry`,
      subtitle: `${exp.role} @ ${exp.company}`,
      message: `Are you sure you want to remove this experience record from your portfolio?`,
      confirmText: 'Delete Experience',
      action: () => {
        const updated = this.experiences().filter(e => e.id !== exp.id);
        this.experiences.set(updated);
        this.studyService.updatePortfolio({ experiences: updated }).subscribe(() => {
          this.closeConfirmModal();
        });
      }
    });
  }

  public promptDeleteProject(proj: ProjectItem): void {
    this.confirmModalState.set({
      isOpen: true,
      title: `Delete Project: "${proj.title}"`,
      subtitle: `Category: ${proj.category}`,
      message: `Are you sure you want to delete "${proj.title}" from your Projects Portfolio?`,
      confirmText: 'Delete Project',
      action: () => {
        const updated = this.projectsList().filter(p => p.id !== proj.id);
        this.projectsList.set(updated);
        this.studyService.updatePortfolio({ projects: updated }).subscribe(() => {
          this.closeConfirmModal();
        });
      }
    });
  }

  public promptDeleteSkillCategory(catIndex: number): void {
    const cat = this.skillCategoriesList()[catIndex];
    this.confirmModalState.set({
      isOpen: true,
      title: `Delete Skill Category: "${cat?.name || 'Category'}"`,
      subtitle: `Contains ${cat?.skills?.length || 0} skills`,
      message: `Are you sure you want to delete category "${cat?.name}" and all skills inside it?`,
      confirmText: 'Delete Category',
      action: () => {
        const current = [...this.skillCategoriesList()];
        current.splice(catIndex, 1);
        this.skillCategoriesList.set(current);
        this.studyService.updatePortfolio({ skillCategories: current }).subscribe(() => {
          this.closeConfirmModal();
        });
      }
    });
  }

  public promptDeleteSkill(catIndex: number, skillIndex: number): void {
    const cat = this.skillCategoriesList()[catIndex];
    const skill = cat?.skills[skillIndex];
    this.confirmModalState.set({
      isOpen: true,
      title: `Delete Skill: "${skill?.name}"`,
      subtitle: `Category: ${cat?.name} • Level: ${skill?.level}%`,
      message: `Remove "${skill?.name}" from your skills matrix?`,
      confirmText: 'Delete Skill',
      action: () => {
        const currentCats = JSON.parse(JSON.stringify(this.skillCategoriesList())) as SkillCategory[];
        currentCats[catIndex].skills.splice(skillIndex, 1);
        this.skillCategoriesList.set(currentCats);
        this.studyService.updatePortfolio({ skillCategories: currentCats }).subscribe(() => {
          this.closeConfirmModal();
        });
      }
    });
  }

  public promptRemoveMetric(index: number): void {
    if (this.portfolioMetrics().length <= 1) {
      this.confirmModalState.set({
        isOpen: true,
        title: 'Cannot Delete Last Metric',
        subtitle: 'Minimum 1 metric required',
        message: 'You must maintain at least one metric on the Home page.',
        confirmText: 'OK',
        action: () => this.closeConfirmModal()
      });
      return;
    }
    const metric = this.portfolioMetrics()[index];
    this.confirmModalState.set({
      isOpen: true,
      title: `Remove Metric: "${metric.label}"`,
      subtitle: `Value: ${metric.value}`,
      message: `Are you sure you want to remove this metric card from the Home page?`,
      confirmText: 'Remove Metric',
      action: () => {
        const updated = this.portfolioMetrics().filter((_, i) => i !== index);
        this.portfolioMetrics.set(updated);
        this.studyService.updatePortfolio({ metrics: updated }).subscribe(() => {
          this.closeConfirmModal();
        });
      }
    });
  }

  public promptDeleteMessage(msg: { id: string; name: string; email: string; subject: string }): void {
    this.confirmModalState.set({
      isOpen: true,
      title: `Delete Contact Message`,
      subtitle: `From: ${msg.name} (${msg.email})`,
      message: `Permanently delete contact message regarding "${msg.subject}"?`,
      confirmText: 'Delete Message',
      action: () => {
        this.studyService.deleteContactMessage(msg.id).subscribe(() => {
          this.refreshMessages();
          this.closeConfirmModal();
        });
      }
    });
  }

  public promptDeleteSubscriber(sub: { id: string; email: string }): void {
    this.confirmModalState.set({
      isOpen: true,
      title: `Remove Newsletter Subscriber`,
      subtitle: `Email: ${sub.email}`,
      message: `Remove "${sub.email}" from the newsletter mailing list?`,
      confirmText: 'Remove Subscriber',
      action: () => {
        this.studyService.deleteNewsletterSubscriber(sub.id).subscribe(() => {
          this.refreshSubscribers();
          this.closeConfirmModal();
        });
      }
    });
  }

  // Resume Parsing & Review State
  public pastedResumeText = signal<string>('');
  public uploadedResumeFileContent = signal<string>('');
  public uploadedResumeFileName = signal<string>('');
  public uploadedResumeFilePayload = signal<{ fileData: string; mimeType: string; fileName: string; isBase64: boolean } | null>(null);
  public isParsingResume = signal<boolean>(false);
  public parseError = signal<string | null>(null);
  public showResumeReviewModal = signal<boolean>(false);
  public parsedResumeData = signal<PortfolioData | null>(null);
  public reviewActiveTab = signal<'profile' | 'metrics' | 'experience' | 'projects' | 'skills'>('profile');
  public toastMessage = signal<string | null>(null);

  // Profile & Resume State
  public isSavingProfile = signal<boolean>(false);
  public profileSuccess = signal<boolean>(false);
  public profileForm = this.fb.group({
    name: ['Aditya Mahajan', Validators.required],
    title: ['Senior Full Stack & AI Systems Engineer', Validators.required],
    location: ['San Francisco, CA', Validators.required],
    bio: ['Building scalable distributed systems and AI platforms.', Validators.required],
    summary: ['Software Architect with 6+ years experience building distributed microservices and AI agent platforms.', Validators.required],
    journey: ['Evolved from core Java microservices to cloud infrastructure and agentic AI systems.', Validators.required],
    careerGoals: ['Democratizing system design knowledge through interactive study notes.', Validators.required],
    resumeUrl: ['/resume.pdf', Validators.required],
    avatarUrl: ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800', Validators.required],
    social: this.fb.group({
      github: ['https://github.com'],
      linkedin: ['https://linkedin.com'],
      twitter: ['https://x.com'],
      email: ['adityamahajan750@gmail.com', [Validators.required, Validators.email]]
    })
  });

  // Portfolio System Metrics state
  public portfolioMetrics = signal<PortfolioMetric[]>([
    { value: '10+', label: 'System Notes' },
    { value: '250K', label: 'Peak QPS Architected' },
    { value: '15+', label: 'Open Source Repos' },
    { value: '99.99%', label: 'SLA Target Uptime' }
  ]);
  public isSavingMetrics = signal<boolean>(false);
  public metricsSuccess = signal<boolean>(false);

  // Experience Modal & Form
  public showExperienceModal = signal<boolean>(false);
  public editingExpId = signal<string | null>(null);
  public experiences = signal<ExperienceItem[]>([]);
  public experienceForm = this.fb.group({
    company: ['', Validators.required],
    role: ['', Validators.required],
    duration: ['', Validators.required],
    location: ['', Validators.required],
    responsibilities: ['', Validators.required],
    technologies: ['', Validators.required]
  });

  // Projects Modal & Form
  public showProjectModal = signal<boolean>(false);
  public editingProjId = signal<string | null>(null);
  public projectsList = signal<ProjectItem[]>([]);
  public projectForm = this.fb.group({
    title: ['', Validators.required],
    category: ['Full Stack', Validators.required],
    description: ['', Validators.required],
    image: ['https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1000', Validators.required],
    technologies: ['', Validators.required],
    githubUrl: ['https://github.com', Validators.required],
    architectureDetails: ['']
  });

  // Skills Matrix Modal & Form
  public skillCategoriesList = signal<SkillCategory[]>([]);
  public showSkillCategoryModal = signal<boolean>(false);
  public editingSkillCatIndex = signal<number | null>(null);
  public skillCategoryForm = this.fb.group({
    name: ['', Validators.required]
  });

  public showSkillModal = signal<boolean>(false);
  public skillCatIndexForSkill = signal<number>(0);
  public editingSkillIndex = signal<number | null>(null);
  public skillForm = this.fb.group({
    name: ['', Validators.required],
    level: [85, [Validators.required, Validators.min(0), Validators.max(100)]],
    icon: ['code', Validators.required],
    experience: ['3 yrs', Validators.required]
  });

  // Article Modal & Form
  public showArticleModal = signal<boolean>(false);
  public editingArticleId = signal<string | null>(null);
  public previewMarkdown = signal<boolean>(false);

  public articleForm = this.fb.group({
    title: ['', Validators.required],
    slug: ['', Validators.required],
    subcategoryId: ['sub-sys-basics', Validators.required],
    sequenceNumber: [1, Validators.required],
    difficulty: ['Intermediate', Validators.required],
    description: ['', Validators.required],
    content: ['', Validators.required]
  });

  // Category Modal & Form
  public showCategoryModal = signal<boolean>(false);
  public editingCatId = signal<string | null>(null);
  public categoryForm = this.fb.group({
    name: ['', Validators.required],
    slug: ['', Validators.required],
    icon: ['folder', Validators.required],
    description: ['']
  });

  // Subcategory Modal & Form
  public showSubcategoryModal = signal<boolean>(false);
  public editingSubId = signal<string | null>(null);
  public subcategoryForm = this.fb.group({
    categoryId: ['cat-sys-design', Validators.required],
    name: ['', Validators.required],
    slug: ['', Validators.required],
    description: ['']
  });

  ngOnInit(): void {
    this.studyService.getAdminAnalytics().subscribe(a => this.analytics.set(a));
    this.refreshSubscribers();
    this.refreshMessages();

    this.studyService.getPortfolio().subscribe(p => {
      if (p.profile) {
        this.profileForm.patchValue({
          name: p.profile.name || 'Aditya Mahajan',
          title: p.profile.title || 'Senior Full Stack & AI Systems Engineer',
          location: p.profile.location || 'San Francisco, CA',
          bio: p.profile.bio || 'Building scalable distributed systems.',
          summary: p.profile.summary || 'Software Architect with 6+ years experience.',
          journey: p.profile.journey || 'Java -> Microservices -> AI Platforms.',
          careerGoals: p.profile.careerGoals || 'Democratizing system design knowledge.',
          resumeUrl: p.profile.resumeUrl || '/resume.pdf',
          avatarUrl: p.profile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800',
          social: {
            github: p.profile.social?.github || 'https://github.com',
            linkedin: p.profile.social?.linkedin || 'https://linkedin.com',
            twitter: p.profile.social?.twitter || 'https://x.com',
            email: p.profile.social?.email || 'adityamahajan750@gmail.com'
          }
        });
      }
      if (p.metrics && p.metrics.length > 0) {
        this.portfolioMetrics.set([...p.metrics]);
      }
      if (p.experiences) {
        this.experiences.set([...p.experiences]);
      }
      if (p.projects) {
        this.projectsList.set([...p.projects]);
      }
      if (p.skillCategories) {
        this.skillCategoriesList.set([...p.skillCategories]);
      }
    });
  }

  public refreshSubscribers(): void {
    this.studyService.getNewsletterSubscribers().subscribe(s => this.subscribersList.set(s));
  }

  public refreshMessages(): void {
    this.studyService.getContactMessages().subscribe(m => this.contactMessages.set(m));
  }

  // --- Profile & Resume File Handlers ---
  public onAvatarFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) {
          this.profileForm.patchValue({ avatarUrl: result });
          this.cdr.markForCheck();
        }
      };
      reader.readAsDataURL(file);
    }
  }

  public onResumeFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) {
          this.profileForm.patchValue({ resumeUrl: result });
          this.cdr.markForCheck();
        }
      };
      reader.readAsDataURL(file);
    }
  }

  public saveProfile(): void {
    if (this.profileForm.invalid) return;
    this.isSavingProfile.set(true);
    this.profileSuccess.set(false);

    const val = this.profileForm.value;
    const profilePayload = {
      name: val.name || '',
      title: val.title || '',
      location: val.location || '',
      bio: val.bio || '',
      summary: val.summary || '',
      journey: val.journey || '',
      careerGoals: val.careerGoals || '',
      resumeUrl: val.resumeUrl || '/resume.pdf',
      avatarUrl: val.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800',
      social: {
        github: val.social?.github || '#',
        linkedin: val.social?.linkedin || '#',
        twitter: val.social?.twitter || '#',
        email: val.social?.email || ''
      }
    };

    this.studyService.updatePortfolio({ profile: profilePayload }).subscribe({
      next: () => {
        this.isSavingProfile.set(false);
        this.profileSuccess.set(true);
        setTimeout(() => this.profileSuccess.set(false), 4000);
      },
      error: () => {
        this.isSavingProfile.set(false);
        this.profileSuccess.set(true);
      }
    });
  }

  // --- Message & Subscriber Deletion ---
  public deleteMessage(id: string): void {
    if (confirm('Delete this contact message permanently?')) {
      this.studyService.deleteContactMessage(id).subscribe(() => this.refreshMessages());
    }
  }

  public deleteSubscriber(id: string): void {
    if (confirm('Remove this subscriber from newsletter list?')) {
      this.studyService.deleteNewsletterSubscriber(id).subscribe(() => this.refreshSubscribers());
    }
  }

  // --- Experience Methods ---
  public openAddExperience(): void {
    this.editingExpId.set(null);
    this.experienceForm.reset({
      company: '',
      role: '',
      duration: '',
      location: '',
      responsibilities: '',
      technologies: ''
    });
    this.showExperienceModal.set(true);
  }

  public openEditExperience(exp: ExperienceItem): void {
    this.editingExpId.set(exp.id);
    this.experienceForm.patchValue({
      company: exp.company,
      role: exp.role,
      duration: exp.duration,
      location: exp.location,
      responsibilities: (exp.responsibilities || []).join('\n'),
      technologies: (exp.technologies || []).join(', ')
    });
    this.showExperienceModal.set(true);
  }

  public saveExperience(): void {
    if (this.experienceForm.invalid) return;
    const val = this.experienceForm.value;
    const respArray = (val.responsibilities || '').split('\n').map(s => s.trim()).filter(Boolean);
    const techArray = (val.technologies || '').split(',').map(s => s.trim()).filter(Boolean);

    const newExpItem: ExperienceItem = {
      id: this.editingExpId() || ('exp-' + Date.now()),
      company: val.company || '',
      role: val.role || '',
      duration: val.duration || '',
      location: val.location || '',
      responsibilities: respArray,
      technologies: techArray
    };

    const currentExps = [...this.experiences()];
    if (this.editingExpId()) {
      const idx = currentExps.findIndex(e => e.id === this.editingExpId());
      if (idx !== -1) currentExps[idx] = newExpItem;
    } else {
      currentExps.unshift(newExpItem);
    }

    this.experiences.set(currentExps);
    this.studyService.updatePortfolio({ experiences: currentExps }).subscribe();
    this.showExperienceModal.set(false);
  }

  public deleteExperience(id: string): void {
    const updated = this.experiences().filter(e => e.id !== id);
    this.experiences.set(updated);
    this.studyService.updatePortfolio({ experiences: updated }).subscribe();
  }

  // --- Projects Methods ---
  public openAddProject(): void {
    this.editingProjId.set(null);
    this.projectForm.reset({
      title: '',
      category: 'Full Stack',
      description: '',
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1000',
      technologies: '',
      githubUrl: 'https://github.com',
      architectureDetails: ''
    });
    this.showProjectModal.set(true);
  }

  public openEditProject(proj: ProjectItem): void {
    this.editingProjId.set(proj.id);
    this.projectForm.patchValue({
      title: proj.title,
      category: proj.category,
      description: proj.description,
      image: proj.image,
      technologies: (proj.technologies || []).join(', '),
      githubUrl: proj.githubUrl,
      architectureDetails: proj.architectureDetails || ''
    });
    this.showProjectModal.set(true);
  }

  public saveProject(): void {
    if (this.projectForm.invalid) return;
    const val = this.projectForm.value;
    const techArray = (val.technologies || '').split(',').map(s => s.trim()).filter(Boolean);

    const newProjItem: ProjectItem = {
      id: this.editingProjId() || ('proj-' + Date.now()),
      title: val.title || '',
      category: val.category || 'Full Stack',
      description: val.description || '',
      isAiProject: (val.category || '').toLowerCase().includes('ai'),
      image: val.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1000',
      technologies: techArray,
      githubUrl: val.githubUrl || 'https://github.com',
      architectureDetails: val.architectureDetails || ''
    };

    const currentProjs = [...this.projectsList()];
    if (this.editingProjId()) {
      const idx = currentProjs.findIndex(p => p.id === this.editingProjId());
      if (idx !== -1) currentProjs[idx] = newProjItem;
    } else {
      currentProjs.unshift(newProjItem);
    }

    this.projectsList.set(currentProjs);
    this.studyService.updatePortfolio({ projects: currentProjs }).subscribe();
    this.showProjectModal.set(false);
  }

  public deleteProject(id: string): void {
    const updated = this.projectsList().filter(p => p.id !== id);
    this.projectsList.set(updated);
    this.studyService.updatePortfolio({ projects: updated }).subscribe();
  }

  // --- Skills Matrix Methods ---
  public openAddSkillCategory(): void {
    this.editingSkillCatIndex.set(null);
    this.skillCategoryForm.reset({ name: '' });
    this.showSkillCategoryModal.set(true);
  }

  public openEditSkillCategory(index: number): void {
    this.editingSkillCatIndex.set(index);
    const cat = this.skillCategoriesList()[index];
    this.skillCategoryForm.patchValue({ name: cat.name });
    this.showSkillCategoryModal.set(true);
  }

  public saveSkillCategory(): void {
    if (this.skillCategoryForm.invalid) return;
    const name = this.skillCategoryForm.value.name?.trim() || '';
    const current = [...this.skillCategoriesList()];

    if (this.editingSkillCatIndex() !== null) {
      const idx = this.editingSkillCatIndex()!;
      current[idx] = { ...current[idx], name };
    } else {
      current.push({ name, skills: [] });
    }

    this.skillCategoriesList.set(current);
    this.studyService.updatePortfolio({ skillCategories: current }).subscribe();
    this.showSkillCategoryModal.set(false);
  }

  public deleteSkillCategory(index: number): void {
    const current = [...this.skillCategoriesList()];
    current.splice(index, 1);
    this.skillCategoriesList.set(current);
    this.studyService.updatePortfolio({ skillCategories: current }).subscribe();
  }

  public openAddSkill(catIndex: number): void {
    this.skillCatIndexForSkill.set(catIndex);
    this.editingSkillIndex.set(null);
    this.skillForm.reset({ name: '', level: 85, icon: 'code', experience: '3 yrs' });
    this.showSkillModal.set(true);
  }

  public openEditSkill(catIndex: number, skillIndex: number): void {
    this.skillCatIndexForSkill.set(catIndex);
    this.editingSkillIndex.set(skillIndex);
    const skill = this.skillCategoriesList()[catIndex].skills[skillIndex];
    this.skillForm.patchValue({
      name: skill.name,
      level: skill.level,
      icon: skill.icon,
      experience: skill.experience
    });
    this.showSkillModal.set(true);
  }

  public saveSkill(): void {
    if (this.skillForm.invalid) return;
    const val = this.skillForm.value;
    const catIndex = this.skillCatIndexForSkill();
    const currentCats = JSON.parse(JSON.stringify(this.skillCategoriesList())) as SkillCategory[];

    const newSkillItem: SkillItem = {
      name: val.name || '',
      level: Number(val.level) || 80,
      icon: val.icon || 'code',
      experience: val.experience || '3 yrs'
    };

    if (this.editingSkillIndex() !== null) {
      const skIndex = this.editingSkillIndex()!;
      currentCats[catIndex].skills[skIndex] = newSkillItem;
    } else {
      currentCats[catIndex].skills.push(newSkillItem);
    }

    this.skillCategoriesList.set(currentCats);
    this.studyService.updatePortfolio({ skillCategories: currentCats }).subscribe();
    this.showSkillModal.set(false);
  }

  public deleteSkill(catIndex: number, skillIndex: number): void {
    const currentCats = JSON.parse(JSON.stringify(this.skillCategoriesList())) as SkillCategory[];
    currentCats[catIndex].skills.splice(skillIndex, 1);
    this.skillCategoriesList.set(currentCats);
    this.studyService.updatePortfolio({ skillCategories: currentCats }).subscribe();
  }

  // --- Portfolio Metrics Configuration ---
  public addMetric(): void {
    this.portfolioMetrics.update(metrics => [
      ...metrics,
      { value: '100+', label: 'New Highlight Metric' }
    ]);
  }

  public removeMetric(index: number): void {
    if (this.portfolioMetrics().length <= 1) {
      alert('You must maintain at least one metric on the Home page.');
      return;
    }
    this.portfolioMetrics.update(metrics => metrics.filter((_, i) => i !== index));
  }

  public saveMetrics(): void {
    this.isSavingMetrics.set(true);
    this.metricsSuccess.set(false);

    this.studyService.updatePortfolio({ metrics: this.portfolioMetrics() }).subscribe({
      next: () => {
        this.isSavingMetrics.set(false);
        this.metricsSuccess.set(true);
        setTimeout(() => this.metricsSuccess.set(false), 4000);
      },
      error: () => {
        this.isSavingMetrics.set(false);
        this.metricsSuccess.set(true);
      }
    });
  }

  // --- Article Editor Methods ---
  public openArticleEditor(): void {
    this.editingArticleId.set(null);
    this.previewMarkdown.set(false);
    this.articleForm.reset({
      subcategoryId: 'sub-sys-basics',
      sequenceNumber: (this.studyService.articles().length || 0) + 1,
      difficulty: 'Intermediate'
    });
    this.showArticleModal.set(true);
  }

  public onTitleInput(): void {
    if (!this.editingArticleId()) {
      const title = this.articleForm.get('title')?.value || '';
      const slug = title.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-');
      this.articleForm.patchValue({ slug });
    }
  }

  public insertMarkdownSnippet(snippet: string): void {
    const current = this.articleForm.get('content')?.value || '';
    this.articleForm.patchValue({ content: current + snippet });
  }

  public getSanitizedMarkdownPreview(): SafeHtml {
    const raw = this.articleForm.get('content')?.value || '*No content written yet...*';
    const html = raw
      .replace(/^### (.*$)/gim, '<h3 class="text-base font-bold mt-4 mb-2">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="text-lg font-bold mt-6 mb-2 border-b border-neutral-200 dark:border-neutral-800 pb-1">$1</h2>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  public editArticle(art: Article): void {
    this.editingArticleId.set(art.id);
    this.previewMarkdown.set(false);
    this.articleForm.patchValue({
      title: art.title,
      slug: art.slug,
      subcategoryId: art.subcategoryId,
      sequenceNumber: art.sequenceNumber,
      difficulty: art.difficulty,
      description: art.description,
      content: art.content
    });
    this.showArticleModal.set(true);
  }

  public saveArticle(): void {
    if (this.articleForm.invalid) return;

    const val = this.articleForm.value;
    const articlePayload: Partial<Article> = {
      categoryId: 'cat-sys-design',
      subcategoryId: val.subcategoryId || 'sub-sys-basics',
      sequenceNumber: val.sequenceNumber || 1,
      title: val.title || '',
      slug: val.slug || '',
      description: val.description || '',
      content: val.content || '',
      readingTimeMinutes: Math.ceil((val.content || '').split(' ').length / 200) || 5,
      difficulty: (val.difficulty || 'Intermediate') as 'Beginner' | 'Intermediate' | 'Advanced',
      tags: ['System Design', 'Architecture'],
      author: 'Aditya Mahajan',
      isPublished: true,
      coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=800'
    };

    if (this.editingArticleId()) {
      this.studyService.updateArticle(this.editingArticleId()!, articlePayload).subscribe(() => {
        this.showArticleModal.set(false);
      });
    } else {
      this.studyService.createArticle(articlePayload).subscribe(() => {
        this.showArticleModal.set(false);
      });
    }
  }

  public deleteArticle(id: string): void {
    if (confirm('Are you sure you want to delete this article?')) {
      this.studyService.deleteArticle(id).subscribe();
    }
  }

  // --- Category CRUD Methods ---
  public openCategoryModal(): void {
    this.editingCatId.set(null);
    this.categoryForm.reset({ icon: 'folder' });
    this.showCategoryModal.set(true);
  }

  public editCategory(cat: Category): void {
    this.editingCatId.set(cat.id);
    this.categoryForm.patchValue({
      name: cat.name,
      slug: cat.slug,
      icon: cat.icon || 'folder',
      description: cat.description || ''
    });
    this.showCategoryModal.set(true);
  }

  public saveCategory(): void {
    if (this.categoryForm.invalid) return;
    const val = this.categoryForm.value;

    if (this.editingCatId()) {
      this.studyService.updateCategory(this.editingCatId()!, {
        name: val.name || '',
        slug: val.slug || '',
        icon: val.icon || 'folder',
        description: val.description || ''
      }).subscribe(() => {
        this.showCategoryModal.set(false);
      });
    } else {
      this.studyService.createCategory({
        name: val.name || '',
        slug: val.slug || '',
        icon: val.icon || 'folder',
        description: val.description || ''
      }).subscribe(() => {
        this.showCategoryModal.set(false);
      });
    }
  }

  public deleteCategory(id: string): void {
    if (confirm('Are you sure you want to delete this category? Associated subcategories and articles will be deleted.')) {
      this.studyService.deleteCategory(id).subscribe();
    }
  }

  // --- Subcategory CRUD Methods ---
  public openSubcategoryModal(): void {
    this.editingSubId.set(null);
    this.subcategoryForm.reset({ categoryId: 'cat-sys-design' });
    this.showSubcategoryModal.set(true);
  }

  public editSubcategory(sub: Subcategory): void {
    this.editingSubId.set(sub.id);
    this.subcategoryForm.patchValue({
      categoryId: sub.categoryId,
      name: sub.name,
      slug: sub.slug,
      description: sub.description || ''
    });
    this.showSubcategoryModal.set(true);
  }

  public saveSubcategory(): void {
    if (this.subcategoryForm.invalid) return;
    const val = this.subcategoryForm.value;

    if (this.editingSubId()) {
      this.studyService.updateSubcategory(this.editingSubId()!, {
        categoryId: val.categoryId || 'cat-sys-design',
        name: val.name || '',
        slug: val.slug || '',
        description: val.description || ''
      }).subscribe(() => {
        this.showSubcategoryModal.set(false);
      });
    } else {
      this.studyService.createSubcategory({
        categoryId: val.categoryId || 'cat-sys-design',
        name: val.name || '',
        slug: val.slug || '',
        description: val.description || ''
      }).subscribe(() => {
        this.showSubcategoryModal.set(false);
      });
    }
  }

  public deleteSubcategory(id: string): void {
    if (confirm('Are you sure you want to delete this subcategory? Associated articles will be deleted.')) {
      this.studyService.deleteSubcategory(id).subscribe();
    }
  }

  public downloadSubscribersCsv(): void {
    const list = this.subscribersList();
    const csvContent = 'data:text/csv;charset=utf-8,' + ['Email,SubscribedDate', ...list.map(s => `${s.email},${s.subscribedAt || s.createdAt}`)].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'subscribers.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // --- Resume Upload & AI Parsing Handlers ---
  public onParseResumeFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const fileName = file.name;
      const extension = fileName.split('.').pop()?.toLowerCase() || '';
      let mimeType = file.type;
      if (!mimeType) {
        if (extension === 'pdf') mimeType = 'application/pdf';
        else if (extension === 'docx' || extension === 'doc') mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        else if (extension === 'json') mimeType = 'application/json';
        else mimeType = 'text/plain';
      }

      this.uploadedResumeFileName.set(fileName);
      const isBinary = extension === 'pdf' || extension === 'doc' || extension === 'docx' || mimeType.includes('pdf') || mimeType.includes('officedocument');

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) {
          this.uploadedResumeFilePayload.set({
            fileData: result,
            mimeType,
            fileName,
            isBase64: isBinary
          });
          this.uploadedResumeFileContent.set(isBinary ? '' : result);
        }
      };

      if (isBinary) {
        reader.readAsDataURL(file);
      } else {
        reader.readAsText(file);
      }
    }
  }

  public triggerResumeParsing(): void {
    const filePayload = this.uploadedResumeFilePayload();
    const textContent = this.pastedResumeText().trim();

    if (!filePayload && !textContent) {
      this.parseError.set('Please select a resume file or paste resume text.');
      return;
    }

    this.isParsingResume.set(true);
    this.parseError.set(null);

    const payload = filePayload ? {
      fileData: filePayload.fileData,
      mimeType: filePayload.mimeType,
      fileName: filePayload.fileName,
      resumeText: textContent || (filePayload.isBase64 ? '' : filePayload.fileData)
    } : {
      resumeText: textContent
    };

    this.studyService.parseResume(payload).subscribe({
      next: (res) => {
        this.isParsingResume.set(false);
        if (res.parsedData) {
          this.parsedResumeData.set(res.parsedData);
          this.showResumeReviewModal.set(true);
          this.reviewActiveTab.set('profile');
        } else {
          this.parseError.set('Failed to parse resume content. Please try again.');
        }
      },
      error: (err) => {
        this.isParsingResume.set(false);
        this.parseError.set('Error processing resume with AI: ' + (err?.error?.error || err.message));
      }
    });
  }

  public approveParsedResumeData(): void {
    const data = this.parsedResumeData();
    if (!data) return;

    this.studyService.updatePortfolio(data).subscribe({
      next: (updatedPortfolio) => {
        if (updatedPortfolio.profile) {
          this.profileForm.patchValue({
            name: updatedPortfolio.profile.name || '',
            title: updatedPortfolio.profile.title || '',
            location: updatedPortfolio.profile.location || '',
            bio: updatedPortfolio.profile.bio || '',
            summary: updatedPortfolio.profile.summary || '',
            journey: updatedPortfolio.profile.journey || '',
            careerGoals: updatedPortfolio.profile.careerGoals || '',
            resumeUrl: updatedPortfolio.profile.resumeUrl || '/resume.pdf',
            avatarUrl: updatedPortfolio.profile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800',
            social: {
              github: updatedPortfolio.profile.social?.github || '',
              linkedin: updatedPortfolio.profile.social?.linkedin || '',
              twitter: updatedPortfolio.profile.social?.twitter || '',
              email: updatedPortfolio.profile.social?.email || ''
            }
          });
        }
        if (updatedPortfolio.experiences) {
          this.experiences.set([...updatedPortfolio.experiences]);
        }
        if (updatedPortfolio.projects) {
          this.projectsList.set([...updatedPortfolio.projects]);
        }
        if (updatedPortfolio.skillCategories) {
          this.skillCategoriesList.set([...updatedPortfolio.skillCategories]);
        }
        if (updatedPortfolio.metrics) {
          this.portfolioMetrics.set([...updatedPortfolio.metrics]);
        }

        this.showResumeReviewModal.set(false);
        this.toastMessage.set('Portfolio successfully updated across all tabs from parsed resume!');
        setTimeout(() => this.toastMessage.set(null), 5000);
      },
      error: (err) => {
        alert('Failed to save parsed portfolio data: ' + err.message);
      }
    });
  }

  public removeParsedMetric(index: number): void {
    const data = this.parsedResumeData();
    if (data && data.metrics) {
      data.metrics.splice(index, 1);
      this.parsedResumeData.set({ ...data });
    }
  }

  public addParsedMetric(): void {
    const data = this.parsedResumeData();
    if (data) {
      if (!data.metrics) data.metrics = [];
      data.metrics.push({ value: '10+', label: 'New Achievement Metric' });
      this.parsedResumeData.set({ ...data });
    }
  }

  public removeParsedExperience(index: number): void {
    const data = this.parsedResumeData();
    if (data && data.experiences) {
      data.experiences.splice(index, 1);
      this.parsedResumeData.set({ ...data });
    }
  }

  public removeParsedProject(index: number): void {
    const data = this.parsedResumeData();
    if (data && data.projects) {
      data.projects.splice(index, 1);
      this.parsedResumeData.set({ ...data });
    }
  }

  public splitTech(str: string): string[] {
    if (!str) return [];
    return str.split(',').map(s => s.trim()).filter(s => s.length > 0);
  }
}
