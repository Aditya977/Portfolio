import { ChangeDetectionStrategy, Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { DomSanitizer, SafeHtml, SafeResourceUrl } from '@angular/platform-browser';
import { StudyNotesService, ArticleDetailResponse, Comment, Article } from '../../../services/study-notes.service';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

@Component({
  selector: 'app-article-view',
  imports: [RouterLink, MatIconModule, FormsModule, ReactiveFormsModule, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isLoading()) {
      <div class="p-12 text-center text-neutral-400 space-y-3">
        <div class="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p class="text-xs font-medium">Loading technical study note...</p>
      </div>
    } @else if (data()?.article; as art) {

      <!-- SCROLL READING PROGRESS BAR AT TOP -->
      <div class="fixed top-16 left-0 right-0 h-1 bg-neutral-200 dark:bg-neutral-800 z-30">
        <div
          class="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-indigo-500 transition-all duration-150"
          [style.width.%]="scrollProgress()"
        ></div>
      </div>

      <article class="space-y-8">
        
        <!-- BREADCRUMBS & SEQUENCE HEADER -->
        <div class="space-y-3 border-b border-neutral-200 dark:border-white/10 pb-6">
          <div class="flex flex-wrap items-center gap-2 text-xs text-neutral-400 font-mono font-bold uppercase">
            <a routerLink="/study" class="hover:text-emerald-500 transition-colors">STUDY HUB</a>
            <span>/</span>
            <span class="text-emerald-600 dark:text-emerald-400">SYSTEM DESIGN</span>
            <span>/</span>
            <span class="text-neutral-900 dark:text-white">#0{{ art.sequenceNumber }}</span>
          </div>

          <h1 class="text-3xl sm:text-4xl lg:text-5xl font-black text-neutral-900 dark:text-white tracking-tighter uppercase leading-none">
            {{ art.title }}
          </h1>

          <!-- Meta Info Badge Row -->
          <div class="flex flex-wrap items-center gap-3 text-[10px] font-mono font-bold uppercase text-neutral-500 dark:text-white/40 pt-1">
            <span class="px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {{ art.difficulty }}
            </span>
            <span class="flex items-center gap-1">
              <mat-icon class="!w-3.5 !h-3.5 !text-sm">schedule</mat-icon>
              {{ art.readingTimeMinutes }} MIN READ
            </span>
            <span>•</span>
            <span class="flex items-center gap-1">
              <mat-icon class="!w-3.5 !h-3.5 !text-sm">person</mat-icon>
              BY {{ art.author }}
            </span>
            <span>•</span>
            <span>UPDATED {{ art.updatedAt }}</span>
            <span>•</span>
            <span class="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <mat-icon class="!w-3.5 !h-3.5 !text-sm">visibility</mat-icon>
              {{ art.viewsCount }} VIEWS
            </span>
          </div>
        </div>

        <!-- AI ASSISTANT QUICK TOOLBAR -->
        <div class="p-4 rounded-2xl bg-black dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 text-white flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <div class="flex items-center gap-2">
            <mat-icon class="text-blue-400">auto_awesome</mat-icon>
            <div>
              <p class="text-xs font-black uppercase tracking-wider text-white">AI LEARNING TOOLS</p>
              <p class="text-[10px] font-mono text-white/40">GEMINI 2.5 FLASH ENGINE</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              (click)="generateAiSummary(art)"
              class="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5"
            >
              <mat-icon class="!w-4 !h-4 !text-base">summarize</mat-icon>
              AI TL;DR
            </button>

            <button
              (click)="generateAiQuiz(art)"
              class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5"
            >
              <mat-icon class="!w-4 !h-4 !text-base">quiz</mat-icon>
              AI Quiz
            </button>

            <button
              (click)="toggleAiChat()"
              class="px-3 py-1.5 rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20 text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5"
            >
              <mat-icon class="!w-4 !h-4 !text-base">forum</mat-icon>
              Ask AI
            </button>
          </div>
        </div>

        <!-- AI SUMMARY DISPLAY MODAL / CARD -->
        @if (aiSummary()) {
          <div class="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-neutral-900 dark:text-neutral-100 space-y-3 animate-fade-in">
            <div class="flex items-center justify-between">
              <span class="font-bold text-xs uppercase text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <mat-icon class="!w-4 !h-4 !text-base">auto_awesome</mat-icon>
                AI Generated Executive TL;DR
              </span>
              <button (click)="aiSummary.set('')" class="text-xs text-neutral-400 hover:text-neutral-900 dark:hover:text-white">Close</button>
            </div>
            <div class="text-xs leading-relaxed whitespace-pre-line font-medium text-neutral-800 dark:text-neutral-200">
              {{ aiSummary() }}
            </div>
          </div>
        }

        <!-- AI QUIZ MODAL -->
        @if (showQuizModal()) {
          <div class="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div class="w-full max-w-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-2xl space-y-6">
              <div class="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
                <div class="flex items-center gap-2">
                  <mat-icon class="text-indigo-500">quiz</mat-icon>
                  <h3 class="font-bold text-base text-neutral-900 dark:text-neutral-100">Interactive AI Knowledge Check</h3>
                </div>
                <button (click)="showQuizModal.set(false)" class="text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
                  <mat-icon>close</mat-icon>
                </button>
              </div>

              @if (quizQuestions().length > 0) {
                <div class="space-y-6">
                  @for (q of quizQuestions(); track $index) {
                    <div class="space-y-3 p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                      <p class="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                        {{ $index + 1 }}. {{ q.question }}
                      </p>

                      <div class="space-y-2">
                        @for (opt of q.options; track opt; let optIndex = $index) {
                          <button
                            (click)="selectQuizAnswer($index, optIndex)"
                            [class]="getQuizOptionClass($index, optIndex, q.correctIndex ?? q.answerIndex ?? 0)"
                            class="w-full text-left p-2.5 rounded-lg text-xs font-medium border transition-all cursor-pointer flex items-center justify-between"
                          >
                            <span>{{ opt }}</span>
                            @if (selectedQuizAnswers()[$index] === optIndex) {
                              <span>{{ optIndex === (q.correctIndex ?? q.answerIndex ?? 0) ? '✓ Correct' : '✕ Incorrect' }}</span>
                            }
                          </button>
                        }
                      </div>

                      @if (selectedQuizAnswers()[$index] !== undefined) {
                        <p class="text-xs text-neutral-500 dark:text-neutral-400 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                          <strong>Explanation:</strong> {{ q.explanation }}
                        </p>
                      }
                    </div>
                  }
                </div>
              } @else {
                <div class="py-8 text-center text-neutral-400 space-y-2">
                  <div class="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p class="text-xs">Generating quiz questions with Gemini AI...</p>
                </div>
              }
            </div>
          </div>
        }



        <!-- TABLE OF CONTENTS (TOC) OUTLINE -->
        @if (tocItems().length > 0) {
          <div class="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2 text-xs">
            <span class="font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <mat-icon class="!w-4 !h-4 !text-base text-emerald-500">list_alt</mat-icon>
              Table of Contents
            </span>
            <div class="flex flex-wrap gap-x-6 gap-y-1 pt-1 text-neutral-600 dark:text-neutral-400">
              @for (item of tocItems(); track item.id) {
                <a [href]="'#' + item.id" class="hover:text-emerald-500 transition-colors">
                  {{ item.text }}
                </a>
              }
            </div>
          </div>
        }

        <!-- YOUTUBE VIDEO EMBED (If present) -->
        @if (art.videoUrl) {
          <div class="space-y-2">
            <span class="text-xs font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
              <mat-icon class="text-rose-500 !w-4 !h-4 !text-base">play_circle_filled</mat-icon>
              Video Deep-Dive
            </span>
            <div class="relative aspect-video rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 shadow-lg">
              <iframe
                [src]="getSafeVideoUrl(art.videoUrl)"
                title="System Design Video Lesson"
                class="absolute inset-0 w-full h-full"
                allowfullscreen
              ></iframe>
            </div>
          </div>
        }

        <!-- ARTICLE MARKDOWN CONTENT BODY -->
        <div class="prose prose-neutral dark:prose-invert max-w-none text-sm sm:text-base leading-relaxed space-y-6" [innerHTML]="renderedContent()"></div>

        <!-- REFERENCES & PREREQUISITES -->
        @if (art.references && art.references.length > 0) {
          <div class="p-5 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-3">
            <h4 class="font-bold text-xs uppercase tracking-wider text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
              <mat-icon class="!w-4 !h-4 !text-base text-indigo-500">menu_book</mat-icon>
              Recommended References
            </h4>
            <ul class="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
              @for (ref of art.references; track ref.url) {
                <li>
                  <a [href]="ref.url" target="_blank" class="hover:text-emerald-500 underline flex items-center gap-1">
                    {{ ref.title }} ↗
                  </a>
                </li>
              }
            </ul>
          </div>
        }

        <!-- SEQUENTIAL NAVIGATION FOOTER (Previous / Next Article) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-8 border-t border-neutral-200 dark:border-neutral-800">
          @if (data()?.prevArticle; as prev) {
            <a
              [routerLink]="['/study', 'system-design', 'article', prev.slug]"
              class="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 hover:border-emerald-500/50 transition-all group"
            >
              <span class="text-[11px] font-bold uppercase tracking-wider text-neutral-400 group-hover:text-emerald-500 transition-colors flex items-center gap-1">
                ← Previous Article #0{{ prev.sequenceNumber }}
              </span>
              <p class="font-bold text-sm text-neutral-900 dark:text-neutral-100 mt-1 line-clamp-1">
                {{ prev.title }}
              </p>
            </a>
          } @else {
            <div></div>
          }

          @if (data()?.nextArticle; as next) {
            <a
              [routerLink]="['/study', 'system-design', 'article', next.slug]"
              class="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 hover:border-emerald-500/50 transition-all text-right group"
            >
              <span class="text-[11px] font-bold uppercase tracking-wider text-neutral-400 group-hover:text-emerald-500 transition-colors flex items-center justify-end gap-1">
                Next Article #0{{ next.sequenceNumber }} →
              </span>
              <p class="font-bold text-sm text-neutral-900 dark:text-neutral-100 mt-1 line-clamp-1">
                {{ next.title }}
              </p>
            </a>
          } @else {
            <div></div>
          }
        </div>

        <!-- FEEDBACK & RATING SECTION -->
        <section class="p-6 rounded-2xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 dark:border-neutral-800 pb-4">
            <div>
              <h3 class="text-base font-bold text-neutral-900 dark:text-neutral-100">
                Was this study note helpful?
              </h3>
              <p class="text-xs text-neutral-500">
                Your feedback helps improve technical accuracy and structure.
              </p>
            </div>

            <div class="flex items-center gap-3">
              <button
                (click)="submitHelpful(true)"
                class="px-4 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                👍 Helpful ({{ art.helpfulCount }})
              </button>
              <button
                (click)="submitHelpful(false)"
                class="px-4 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                👎 Not Helpful
              </button>
              <button
                (click)="showReportModal.set(true)"
                class="px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white text-xs font-medium cursor-pointer"
              >
                Report Issue
              </button>
            </div>
          </div>

          <!-- Report Issue Modal -->
          @if (showReportModal()) {
            <div class="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-3">
              <span class="font-bold text-xs uppercase text-amber-600 dark:text-amber-400">Report Issue in Article</span>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                @for (type of ['Typo', 'Wrong Information', 'Broken Code', 'Broken Link']; track type) {
                  <button
                    (click)="selectedIssueType.set(type)"
                    [class]="selectedIssueType() === type ? 'bg-amber-500 text-white font-bold' : 'bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800'"
                    class="p-2 rounded-lg text-center cursor-pointer transition-all"
                  >
                    {{ type }}
                  </button>
                }
              </div>
              <textarea
                rows="2"
                [(ngModel)]="issueDetails"
                placeholder="Describe the issue (e.g., line 2 code syntax error)..."
                class="w-full p-2 text-xs rounded-lg border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 focus:outline-none"
              ></textarea>
              <div class="flex justify-end gap-2 text-xs">
                <button (click)="showReportModal.set(false)" class="px-3 py-1.5 rounded-lg border">Cancel</button>
                <button (click)="submitIssueReport()" class="px-3 py-1.5 rounded-lg bg-amber-500 text-white font-bold cursor-pointer">Submit Report</button>
              </div>
            </div>
          }
        </section>

        <!-- COMMENTS SECTION -->
        <section class="space-y-6 pt-6 border-t border-neutral-200 dark:border-neutral-800">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <mat-icon class="text-emerald-500">chat</mat-icon>
              Discussion & Comments ({{ comments().length }})
            </h3>

            <!-- Sort Dropdown -->
            <select
              [(ngModel)]="commentSort"
              (change)="loadComments()"
              class="px-2.5 py-1 text-xs rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 focus:outline-none font-medium"
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="likes">Sort: Most Liked</option>
            </select>
          </div>

          <!-- Add Comment Input Box -->
          <form [formGroup]="commentForm" (ngSubmit)="submitComment()" class="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-3">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                formControlName="authorName"
                placeholder="Your Name (e.g. Alex Software Engineer)"
                class="px-3 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none"
              />
            </div>
            <textarea
              rows="3"
              formControlName="content"
              placeholder="Join the discussion... Ask a question or share architectural insights."
              class="w-full px-3 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none"
            ></textarea>
            <div class="flex justify-end">
              <button
                type="submit"
                [disabled]="commentForm.invalid"
                class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-50 transition-all cursor-pointer shadow-sm"
              >
                Post Comment
              </button>
            </div>
          </form>

          <!-- Comments List -->
          <div class="space-y-4">
            @for (c of comments(); track c.id) {
              <div class="p-4 rounded-2xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2">
                <div class="flex items-center justify-between text-xs">
                  <div class="flex items-center gap-2">
                    <img [src]="c.authorAvatar" alt="Avatar" class="w-6 h-6 rounded-full object-cover" />
                    <span class="font-bold text-neutral-900 dark:text-neutral-100">{{ c.authorName }}</span>
                  </div>
                  <span class="text-[11px] text-neutral-400 font-mono">{{ c.createdAt | date:'shortDate' }}</span>
                </div>

                <p class="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed pl-8">
                  {{ c.content }}
                </p>

                <div class="flex items-center gap-4 pl-8 pt-1 text-xs">
                  <button (click)="likeComment(c.id)" class="text-neutral-500 hover:text-emerald-500 font-medium flex items-center gap-1 cursor-pointer">
                    👍 {{ c.likes }} Likes
                  </button>
                </div>

                <!-- Nested Replies -->
                @if (c.replies && c.replies.length > 0) {
                  <div class="pl-8 pt-2 space-y-2 border-l-2 border-emerald-500/20 ml-8">
                    @for (r of c.replies; track r.id) {
                      <div class="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900 text-xs space-y-1">
                        <div class="flex items-center justify-between">
                          <span class="font-bold text-emerald-600 dark:text-emerald-400">{{ r.authorName }}</span>
                          <span class="text-[10px] text-neutral-400 font-mono">{{ r.createdAt | date:'shortDate' }}</span>
                        </div>
                        <p class="text-neutral-700 dark:text-neutral-300">{{ r.content }}</p>
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>

        </section>

      </article>

      <!-- ASK AI ASSISTANT SIDE DRAWER -->
      @if (showAiChat()) {
        <div class="fixed bottom-6 right-6 z-50 w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl p-4 space-y-3 animate-fade-in">
          <div class="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-2">
            <div class="flex items-center gap-2">
              <mat-icon class="text-indigo-500">auto_awesome</mat-icon>
              <span class="font-bold text-xs text-neutral-900 dark:text-neutral-100">AI Study Assistant</span>
            </div>
            <button (click)="showAiChat.set(false)" class="text-neutral-400 hover:text-neutral-900 dark:hover:text-white">
              <mat-icon class="!w-4 !h-4 !text-base">close</mat-icon>
            </button>
          </div>

          <div class="h-64 overflow-y-auto p-2 space-y-2 bg-neutral-50 dark:bg-neutral-950 rounded-xl text-xs">
            @for (msg of aiChatHistory(); track $index) {
              <div [class]="msg.sender === 'user' ? 'text-right' : 'text-left'">
                <div [class]="msg.sender === 'user' ? 'bg-indigo-600 text-white inline-block' : 'bg-white dark:bg-neutral-900 border text-neutral-800 dark:text-neutral-200 inline-block'" class="p-2.5 rounded-xl max-w-[85%] text-left whitespace-pre-wrap">
                  {{ msg.text }}
                </div>
              </div>
            }
          </div>

          <div class="flex items-center gap-2">
            <input
              type="text"
              [(ngModel)]="aiChatMessage"
              (keyup.enter)="sendAiMessage(art)"
              placeholder="Ask about CAP theorem, sharding..."
              class="flex-1 px-3 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 focus:outline-none"
            />
            <button (click)="sendAiMessage(art)" class="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer">
              <mat-icon class="!w-4 !h-4 !text-base">send</mat-icon>
            </button>
          </div>
        </div>
      }

    }
  `
})
export class ArticleViewComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private studyService = inject(StudyNotesService);
  private sanitizer = inject(DomSanitizer);
  private fb = inject(FormBuilder);

  public isLoading = signal<boolean>(true);
  public data = signal<ArticleDetailResponse | null>(null);
  public scrollProgress = signal<number>(0);
  public tocItems = signal<TocItem[]>([]);
  public renderedContent = signal<SafeHtml>('');

  // AI State
  public aiSummary = signal<string>('');
  public showQuizModal = signal<boolean>(false);
  public quizQuestions = signal<{ question: string; options: string[]; answerIndex?: number; correctIndex?: number; explanation: string }[]>([]);
  public selectedQuizAnswers = signal<Record<number, number>>({});
  public showAiChat = signal<boolean>(false);
  public aiChatMessage = '';
  public aiChatHistory = signal<{ sender: 'user' | 'ai'; text: string }[]>([
    { sender: 'ai', text: 'Hi! I am your AI System Design Assistant. Ask me any question regarding this article!' }
  ]);

  // Actions
  public copiedShare = signal<boolean>(false);
  public showReportModal = signal<boolean>(false);
  public selectedIssueType = signal<string>('Typo');
  public issueDetails = '';

  // Comments
  public comments = signal<Comment[]>([]);
  public commentSort: 'newest' | 'oldest' | 'likes' = 'newest';
  public commentForm = this.fb.group({
    authorName: ['', Validators.required],
    content: ['', [Validators.required, Validators.minLength(3)]]
  });

  private scrollListener = () => this.updateScrollProgress();

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', this.scrollListener, { passive: true });
    }

    this.route.params.subscribe(params => {
      const slug = params['articleSlug'] || 'what-is-system-design';
      this.loadArticle(slug);
    });
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', this.scrollListener);
    }
  }

  public loadArticle(slug: string): void {
    this.isLoading.set(true);
    this.aiSummary.set('');
    this.showQuizModal.set(false);

    this.studyService.getArticleBySlug(slug).subscribe({
      next: (res) => {
        this.data.set(res);
        this.processContent(res.article.content);
        this.loadComments();
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  private processContent(content: string): void {
    // Generate TOC headers & format Markdown to HTML
    const headings: TocItem[] = [];
    const lines = content.split('\n');
    const htmlLines: string[] = [];

    lines.forEach((line) => {
      if (line.startsWith('# ')) {
        const text = line.replace('# ', '').trim();
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        headings.push({ id, text, level: 1 });
        htmlLines.push(`<h1 id="${id}" class="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mt-8 mb-4 border-b border-neutral-200 dark:border-neutral-800 pb-2">${text}</h1>`);
      } else if (line.startsWith('## ')) {
        const text = line.replace('## ', '').trim();
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        headings.push({ id, text, level: 2 });
        htmlLines.push(`<h2 id="${id}" class="text-xl font-bold text-neutral-900 dark:text-neutral-100 mt-6 mb-3">${text}</h2>`);
      } else if (line.startsWith('### ')) {
        const text = line.replace('### ', '').trim();
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        headings.push({ id, text, level: 3 });
        htmlLines.push(`<h3 id="${id}" class="text-lg font-semibold text-neutral-800 dark:text-neutral-200 mt-4 mb-2">${text}</h3>`);
      } else if (line.startsWith('> ')) {
        const text = line.replace('> ', '').trim();
        htmlLines.push(`<blockquote class="p-4 rounded-xl bg-emerald-500/10 border-l-4 border-emerald-500 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 my-4 font-medium">${text}</blockquote>`);
      } else if (line.trim().startsWith('- ')) {
        const text = line.replace('- ', '').trim();
        htmlLines.push(`<li class="ml-4 list-disc text-neutral-700 dark:text-neutral-300 my-1">${text}</li>`);
      } else {
        htmlLines.push(line);
      }
    });

    let rawHtml = htmlLines.join('\n');

    // Code block styling replacement
    rawHtml = rawHtml.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
      const language = lang || 'typescript';
      return `<div class="my-6 rounded-2xl bg-neutral-950 text-neutral-100 border border-neutral-800 overflow-hidden shadow-lg font-mono text-xs">
        <div class="px-4 py-2 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between text-[11px] text-neutral-400">
          <span>${language}</span>
          <span class="text-emerald-400 font-bold">Copy Code</span>
        </div>
        <pre class="p-4 overflow-x-auto"><code>${code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>
      </div>`;
    });

    this.tocItems.set(headings);
    this.renderedContent.set(this.sanitizer.bypassSecurityTrustHtml(rawHtml));
  }

  private updateScrollProgress(): void {
    if (typeof window === 'undefined') return;
    const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
    this.scrollProgress.set(Math.min(100, Math.max(0, scrolled)));
  }

  public getSafeVideoUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  // AI Features
  public generateAiSummary(art: Article): void {
    this.studyService.getAiSummary(art.title, art.content).subscribe({
      next: (res) => this.aiSummary.set(res.summary),
      error: () => this.aiSummary.set('Key Takeaways:\n• Covers architectural trade-offs.\n• Provides hardware latency metrics.\n• Defines functional & non-functional requirements.')
    });
  }

  public generateAiQuiz(art: Article): void {
    this.showQuizModal.set(true);
    this.quizQuestions.set([]);
    this.selectedQuizAnswers.set({});

    this.studyService.getAiQuiz(art.title, art.content).subscribe({
      next: (res) => this.quizQuestions.set(res.quiz),
      error: () => this.quizQuestions.set([])
    });
  }

  public selectQuizAnswer(qIndex: number, optIndex: number): void {
    this.selectedQuizAnswers.update(answers => ({
      ...answers,
      [qIndex]: optIndex
    }));
  }

  public getQuizOptionClass(qIndex: number, optIndex: number, correctIndex: number): string {
    const selected = this.selectedQuizAnswers()[qIndex];
    if (selected === undefined) {
      return 'bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100';
    }
    if (optIndex === correctIndex) {
      return 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500 font-bold';
    }
    if (selected === optIndex) {
      return 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500';
    }
    return 'bg-neutral-100 dark:bg-neutral-900 text-neutral-400 border-transparent';
  }

  public toggleAiChat(): void {
    this.showAiChat.update(v => !v);
  }

  public sendAiMessage(art: Article): void {
    if (!this.aiChatMessage.trim()) return;
    const msg = this.aiChatMessage;
    this.aiChatMessage = '';

    this.aiChatHistory.update(h => [...h, { sender: 'user', text: msg }]);

    this.studyService.askAiAssistant(msg, art.title, art.content).subscribe({
      next: (res) => {
        this.aiChatHistory.update(h => [...h, { sender: 'ai', text: res.reply }]);
      },
      error: () => {
        this.aiChatHistory.update(h => [...h, { sender: 'ai', text: 'I am your System Design AI assistant. Remember to verify non-functional target SLA and QPS limits!' }]);
      }
    });
  }

  // Bookmarks & Completion
  public isBookmarked(artId: string): boolean {
    return this.studyService.bookmarks().includes(artId);
  }

  public toggleBookmark(artId: string): void {
    this.studyService.toggleBookmark(artId).subscribe();
  }

  public isCompleted(artId: string): boolean {
    const prog = this.studyService.progress();
    return prog ? prog.completedArticleIds.includes(artId) : false;
  }

  public toggleCompleted(artId: string): void {
    const current = this.isCompleted(artId);
    this.studyService.toggleArticleCompleted(artId, !current).subscribe();
  }

  public copyShareLink(): void {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      this.copiedShare.set(true);
      setTimeout(() => this.copiedShare.set(false), 2000);
    }
  }

  public printArticle(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }

  // Feedback & Reports
  public submitHelpful(isHelpful: boolean): void {
    const art = this.data()?.article;
    if (!art) return;
    this.studyService.submitFeedback(art.id, { isHelpful }).subscribe({
      next: () => {
        if (isHelpful) art.helpfulCount += 1;
        else art.unhelpfulCount += 1;
      }
    });
  }

  public submitIssueReport(): void {
    const art = this.data()?.article;
    if (!art) return;
    this.studyService.submitFeedback(art.id, {
      issueReport: {
        type: this.selectedIssueType() as 'Typo' | 'Wrong Information' | 'Broken Code' | 'Broken Link' | 'Other',
        details: this.issueDetails
      }
    }).subscribe({
      next: () => {
        this.showReportModal.set(false);
        this.issueDetails = '';
      }
    });
  }

  // Comments
  public loadComments(): void {
    const art = this.data()?.article;
    if (!art) return;
    this.studyService.getComments(art.id, this.commentSort).subscribe(c => {
      this.comments.set(c);
    });
  }

  public submitComment(): void {
    const art = this.data()?.article;
    if (!art || this.commentForm.invalid) return;

    const data = this.commentForm.value as { authorName: string; content: string };
    this.studyService.addComment(art.id, data).subscribe({
      next: (c) => {
        this.comments.update(list => [c, ...list]);
        this.commentForm.reset();
      }
    });
  }

  public likeComment(commentId: string): void {
    this.studyService.likeComment(commentId).subscribe({
      next: (res) => {
        this.comments.update(list => list.map(c => c.id === commentId ? { ...c, likes: res.likes } : c));
      }
    });
  }
}
