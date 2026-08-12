import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of, tap } from 'rxjs';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  order: number;
}

export interface Subcategory {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  order: number;
}

export interface Article {
  id: string;
  categoryId: string;
  subcategoryId: string;
  sequenceNumber: number;
  slug: string;
  title: string;
  description: string;
  coverImage: string;
  readingTimeMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  tags: string[];
  author: string;
  createdAt: string;
  updatedAt: string;
  isPublished: boolean;
  content: string;
  videoUrl?: string;
  references?: { title: string; url: string }[];
  prerequisites?: string[];
  viewsCount: number;
  helpfulCount: number;
  unhelpfulCount: number;
}

export interface ArticleDetailResponse {
  article: Article;
  prevArticle: { id: string; slug: string; title: string; sequenceNumber: number } | null;
  nextArticle: { id: string; slug: string; title: string; sequenceNumber: number } | null;
}

export interface ReadingProgressData {
  userId: string;
  completedArticleIds: string[];
  lastReadArticleId?: string;
  totalArticles: number;
  completedCount: number;
  remainingCount: number;
  percentage: number;
}

export interface FeedbackInput {
  rating?: number;
  isHelpful?: boolean;
  comment?: string;
  issueReport?: {
    type: 'Typo' | 'Wrong Information' | 'Broken Code' | 'Broken Link' | 'Other';
    details: string;
  };
}

export interface CommentInput {
  authorName: string;
  authorAvatar?: string;
  content: string;
  parentId?: string | null;
}

export interface Comment {
  id: string;
  articleId: string;
  parentId?: string | null;
  authorName: string;
  authorAvatar?: string;
  content: string;
  likes: number;
  createdAt: string;
  replies?: Comment[];
}

export interface PortfolioMetric {
  value: string;
  label: string;
}

export interface SkillItem {
  name: string;
  level: number;
  icon: string;
  experience: string;
}

export interface SkillCategory {
  name: string;
  skills: SkillItem[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  duration: string;
  location: string;
  responsibilities: string[];
  technologies: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  category: string;
  isAiProject: boolean;
  image: string;
  technologies: string[];
  githubUrl: string;
  liveUrl?: string;
  architectureDetails?: string;
}

export interface PortfolioData {
  metrics?: PortfolioMetric[];
  profile: {
    name: string;
    title: string;
    location: string;
    bio: string;
    summary: string;
    journey: string;
    careerGoals: string;
    resumeUrl: string;
    avatarUrl: string;
    social: {
      github: string;
      linkedin: string;
      twitter: string;
      email: string;
    };
  };
  skillCategories: SkillCategory[];
  experiences: ExperienceItem[];
  projects: ProjectItem[];
}

@Injectable({
  providedIn: 'root'
})
export class StudyNotesService {
  private http = inject(HttpClient);

  // Client Signals for dynamic reactivity
  public portfolioData = signal<PortfolioData | null>(null);
  public categories = signal<Category[]>([]);
  public subcategories = signal<Subcategory[]>([]);
  public articles = signal<Article[]>([]);
  public progress = signal<ReadingProgressData | null>(null);
  public bookmarks = signal<string[]>([]);
  public currentUserId = 'user-visitor-1';

  constructor() {
    this.loadInitialData();
  }

  public loadInitialData(): void {
    this.getPortfolio().subscribe();
    this.getCategories().subscribe();
    this.getSubcategories().subscribe();
    this.getArticles().subscribe();
    this.loadProgress();
    this.loadBookmarks();
  }

  // Portfolio
  public getPortfolio(forceRefresh = false): Observable<PortfolioData> {
    if (!forceRefresh && this.portfolioData()) {
      return of(this.portfolioData()!);
    }
    return this.http.get<PortfolioData>('/api/portfolio').pipe(
      tap(data => this.portfolioData.set(data)),
      catchError(() => {
        const fallback: PortfolioData = {
          metrics: [
            { value: '10+', label: 'System Notes' },
            { value: '250K', label: 'Peak QPS Architected' },
            { value: '15+', label: 'Open Source Repos' },
            { value: '99.99%', label: 'SLA Target Uptime' }
          ],
          profile: {
            name: 'Aditya Mahajan',
            title: 'Senior Full Stack & AI Systems Engineer',
            location: 'San Francisco, CA',
            bio: 'Building scalable distributed systems and AI platforms.',
            summary: 'Software Architect with 6+ years experience.',
            journey: 'Java -> Distributed Systems -> Full Stack & AI Agents.',
            careerGoals: 'Democratizing system design knowledge.',
            resumeUrl: '#',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600',
            social: { github: '#', linkedin: '#', twitter: '#', email: 'adityamahajan750@gmail.com' }
          },
          skillCategories: [],
          experiences: [],
          projects: []
        };
        if (!this.portfolioData()) {
          this.portfolioData.set(fallback);
        }
        return of(this.portfolioData()! || fallback);
      })
    );
  }

  public updatePortfolio(data: Partial<PortfolioData>): Observable<PortfolioData> {
    return this.http.put<PortfolioData>('/api/portfolio', data).pipe(
      tap(updated => this.portfolioData.set(updated))
    );
  }

  // Categories & Subcategories
  public getCategories(forceRefresh = false): Observable<Category[]> {
    if (!forceRefresh && this.categories().length > 0) {
      return of(this.categories());
    }
    return this.http.get<Category[]>('/api/categories').pipe(
      tap(cats => this.categories.set(cats)),
      catchError(() => of(this.categories()))
    );
  }

  public createCategory(cat: Partial<Category>): Observable<Category> {
    return this.http.post<Category>('/api/categories', cat).pipe(
      tap(() => this.getCategories(true).subscribe())
    );
  }

  public updateCategory(id: string, cat: Partial<Category>): Observable<Category> {
    return this.http.put<Category>(`/api/categories/${id}`, cat).pipe(
      tap(() => this.getCategories(true).subscribe())
    );
  }

  public deleteCategory(id: string): Observable<unknown> {
    return this.http.delete(`/api/categories/${id}`).pipe(
      tap(() => this.loadInitialData())
    );
  }

  public getSubcategories(categoryId?: string, forceRefresh = false): Observable<Subcategory[]> {
    if (!categoryId && !forceRefresh && this.subcategories().length > 0) {
      return of(this.subcategories());
    }
    const url = categoryId ? `/api/subcategories?categoryId=${categoryId}` : '/api/subcategories';
    return this.http.get<Subcategory[]>(url).pipe(
      tap(subs => {
        if (!categoryId) {
          this.subcategories.set(subs);
        }
      }),
      catchError(() => of([]))
    );
  }

  public createSubcategory(sub: Partial<Subcategory>): Observable<Subcategory> {
    return this.http.post<Subcategory>('/api/subcategories', sub).pipe(
      tap(() => this.getSubcategories(undefined, true).subscribe())
    );
  }

  public updateSubcategory(id: string, sub: Partial<Subcategory>): Observable<Subcategory> {
    return this.http.put<Subcategory>(`/api/subcategories/${id}`, sub).pipe(
      tap(() => this.getSubcategories(undefined, true).subscribe())
    );
  }

  public deleteSubcategory(id: string): Observable<unknown> {
    return this.http.delete(`/api/subcategories/${id}`).pipe(
      tap(() => this.loadInitialData())
    );
  }

  // Articles
  public getArticles(params?: { categoryId?: string; subcategoryId?: string; search?: string; tag?: string; status?: string }, forceRefresh = false): Observable<Article[]> {
    const hasParams = params && Object.keys(params).length > 0;
    if (!hasParams && !forceRefresh && this.articles().length > 0) {
      return of(this.articles());
    }

    const queryParams: string[] = [];
    if (params?.categoryId) queryParams.push(`categoryId=${params.categoryId}`);
    if (params?.subcategoryId) queryParams.push(`subcategoryId=${params.subcategoryId}`);
    if (params?.search) queryParams.push(`search=${encodeURIComponent(params.search)}`);
    if (params?.tag) queryParams.push(`tag=${encodeURIComponent(params.tag)}`);
    if (params?.status) queryParams.push(`status=${params.status}`);

    const queryString = queryParams.length ? '?' + queryParams.join('&') : '';
    return this.http.get<Article[]>(`/api/articles${queryString}`).pipe(
      tap(arts => {
        if (!hasParams) {
          this.articles.set(arts);
        }
      }),
      catchError(() => of([]))
    );
  }

  public getArticleBySlug(slugOrId: string): Observable<ArticleDetailResponse> {
    return this.http.get<ArticleDetailResponse>(`/api/articles/${slugOrId}`);
  }

  public createArticle(article: Partial<Article>): Observable<Article> {
    return this.http.post<Article>('/api/articles', article).pipe(
      tap(() => this.getArticles(undefined, true).subscribe())
    );
  }

  public updateArticle(id: string, article: Partial<Article>): Observable<Article> {
    return this.http.put<Article>(`/api/articles/${id}`, article).pipe(
      tap(() => this.getArticles(undefined, true).subscribe())
    );
  }

  public deleteArticle(id: string): Observable<unknown> {
    return this.http.delete(`/api/articles/${id}`).pipe(
      tap(() => this.getArticles(undefined, true).subscribe())
    );
  }

  // Feedback & Comments
  public submitFeedback(articleId: string, feedback: FeedbackInput): Observable<unknown> {
    return this.http.post(`/api/articles/${articleId}/feedback`, feedback);
  }

  public getComments(articleId: string, sort: 'newest' | 'oldest' | 'likes' = 'newest'): Observable<Comment[]> {
    return this.http.get<Comment[]>(`/api/articles/${articleId}/comments?sort=${sort}`).pipe(
      catchError(() => of([]))
    );
  }

  public addComment(articleId: string, comment: CommentInput): Observable<Comment> {
    return this.http.post<Comment>(`/api/articles/${articleId}/comments`, comment);
  }

  public likeComment(commentId: string): Observable<{ likes: number }> {
    return this.http.post<{ likes: number }>(`/api/comments/${commentId}/like`, {});
  }

  // Bookmarks & Reading Progress
  public loadBookmarks(): void {
    this.http.get<Article[]>(`/api/bookmarks/${this.currentUserId}`).pipe(
      catchError(() => of([]))
    ).subscribe(list => {
      this.bookmarks.set(list.map(a => a.id));
    });
  }

  public toggleBookmark(articleId: string): Observable<{ bookmarked: boolean }> {
    return this.http.post<{ bookmarked: boolean }>('/api/bookmarks', {
      userId: this.currentUserId,
      articleId
    }).pipe(
      tap(res => {
        if (res.bookmarked) {
          this.bookmarks.update(b => [...b, articleId]);
        } else {
          this.bookmarks.update(b => b.filter(id => id !== articleId));
        }
      })
    );
  }

  public loadProgress(): void {
    this.http.get<ReadingProgressData>(`/api/progress/${this.currentUserId}`).pipe(
      catchError(() => of(null))
    ).subscribe(p => {
      if (p) this.progress.set(p);
    });
  }

  public toggleArticleCompleted(articleId: string, isCompleted: boolean): Observable<ReadingProgressData> {
    return this.http.post<ReadingProgressData>('/api/progress', {
      userId: this.currentUserId,
      articleId,
      isCompleted,
      setLastRead: true
    }).pipe(
      tap(p => this.progress.set(p))
    );
  }

  // Newsletter & Contact
  public subscribeNewsletter(email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>('/api/newsletter/subscribe', { email });
  }

  public sendContact(data: { name: string; email: string; subject: string; message: string }): Observable<unknown> {
    return this.http.post('/api/contact', data);
  }

  // Admin Analytics & Lists
  public getAdminAnalytics(): Observable<{ totalViews: number; totalHelpful: number; activeArticles: number }> {
    return this.http.get<{ totalViews: number; totalHelpful: number; activeArticles: number }>('/api/admin/analytics');
  }

  public getNewsletterSubscribers(): Observable<{ id: string; email: string; subscribedAt?: string }[]> {
    return this.http.get<{ id: string; email: string; subscribedAt?: string }[]>('/api/newsletter/subscribers');
  }

  public deleteNewsletterSubscriber(id: string): Observable<unknown> {
    return this.http.delete(`/api/newsletter/subscribers/${id}`);
  }

  public getContactMessages(): Observable<{ id: string; name: string; email: string; subject: string; message: string; createdAt: string }[]> {
    return this.http.get<{ id: string; name: string; email: string; subject: string; message: string; createdAt: string }[]>('/api/contact/messages');
  }

  public deleteContactMessage(id: string): Observable<unknown> {
    return this.http.delete(`/api/contact/messages/${id}`);
  }

  // Gemini AI Features
  public getAiSummary(title: string, content: string): Observable<{ summary: string }> {
    return this.http.post<{ summary: string }>('/api/ai/summarize', { title, content });
  }

  public getAiQuiz(title: string, content: string): Observable<{ quiz: { question: string; options: string[]; answerIndex: number; explanation: string }[] }> {
    return this.http.post<{ quiz: { question: string; options: string[]; answerIndex: number; explanation: string }[] }>('/api/ai/quiz', { title, content });
  }

  public askAiAssistant(message: string, articleTitle?: string, articleContent?: string): Observable<{ reply: string }> {
    return this.http.post<{ reply: string }>('/api/ai/chat', { message, articleTitle, articleContent });
  }

  public parseResume(payload: string | { resumeText?: string; fileData?: string; mimeType?: string; fileName?: string }): Observable<{ parsedData: PortfolioData; source: string }> {
    const body = typeof payload === 'string' ? { resumeText: payload } : payload;
    return this.http.post<{ parsedData: PortfolioData; source: string }>('/api/ai/parse-resume', body);
  }
}
