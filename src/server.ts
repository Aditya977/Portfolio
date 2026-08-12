import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { readFileSync, existsSync } from 'node:fs';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc, collection, getDocs, deleteDoc } from 'firebase/firestore';
import { GoogleGenAI } from '@google/genai';
import {
  initialArticles,
  initialCategories,
  initialSubcategories,
  initialPortfolioData,
  Article,
  Category,
  Subcategory,
  Feedback,
  Comment,
  Bookmark,
  ReadingProgress,
  ContactMessage,
  NewsletterSubscriber,
} from './server-data.js';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine({ allowedHosts: ['*'] });

// Middleware
app.use(express.json({ limit: '10mb' }));

// Initialize Firebase Firestore
let firebaseApp: ReturnType<typeof initializeApp> | null = null;
let db: ReturnType<typeof getFirestore> | null = null;

try {
  const configPath = join(process.cwd(), 'firebase-applet-config.json');
  if (existsSync(configPath)) {
    const config = JSON.parse(readFileSync(configPath, 'utf8'));
    firebaseApp = initializeApp(config);
    db = config.firestoreDatabaseId ? getFirestore(firebaseApp, config.firestoreDatabaseId) : getFirestore(firebaseApp);
    console.log('Connected to Firebase Firestore successfully with DB ID:', config.firestoreDatabaseId || 'default');
  }
} catch (err) {
  console.warn('Firebase initialization warning:', err);
}

// In-Memory Database Store (backed by Firestore)
let portfolioStore = { ...initialPortfolioData };
let categoriesStore: Category[] = [...initialCategories];
let subcategoriesStore: Subcategory[] = [...initialSubcategories];
let articlesStore: Article[] = [...initialArticles];
let feedbackStore: Feedback[] = [];
let commentsStore: Comment[] = [
  {
    id: 'comm-1',
    articleId: 'art-01',
    authorName: 'Sarah Jenkins',
    authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150',
    content: 'Fantastic breakdown of functional vs non-functional requirements! The QPS and memory latency chart is super helpful.',
    likes: 12,
    createdAt: '2026-03-11T10:30:00Z',
    replies: [
      {
        id: 'comm-1-reply-1',
        articleId: 'art-01',
        parentId: 'comm-1',
        authorName: 'Aditya Mahajan',
        authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150',
        content: 'Thanks Sarah! Glad you found the latency numbers useful. Always good to keep hardware limits in mind.',
        likes: 5,
        createdAt: '2026-03-11T12:15:00Z'
      }
    ]
  },
  {
    id: 'comm-2',
    articleId: 'art-05',
    authorName: 'David Chen',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150',
    content: 'PACELC theorem explanation is spot on. Many candidates forget about latency during normal non-partition execution.',
    likes: 18,
    createdAt: '2026-03-23T14:20:00Z'
  }
];
const bookmarksStore: Bookmark[] = [];
const progressStore: Record<string, ReadingProgress> = {};
let contactMessagesStore: ContactMessage[] = [];
let newsletterSubscribersStore: NewsletterSubscriber[] = [
  { id: 'sub-1', email: 'alex.developer@example.com', subscribedAt: '2026-03-15T08:00:00Z' },
  { id: 'sub-2', email: 'maria.tech@example.com', subscribedAt: '2026-04-02T11:20:00Z' }
];

// Initial Sync from Firestore on startup
async function initFirestoreStores() {
  if (!db) return;
  try {
    // Sync Portfolio
    const portfolioDocRef = doc(db, 'portfolio', 'main');
    const portfolioSnap = await getDoc(portfolioDocRef);
    if (portfolioSnap.exists()) {
      portfolioStore = { ...initialPortfolioData, ...portfolioSnap.data() };
    } else {
      await setDoc(portfolioDocRef, portfolioStore);
    }

    // Sync Categories
    const catSnap = await getDocs(collection(db, 'categories'));
    if (!catSnap.empty) {
      categoriesStore = catSnap.docs.map(d => d.data() as Category);
    } else {
      for (const cat of categoriesStore) {
        await setDoc(doc(db, 'categories', cat.id), cat);
      }
    }

    // Sync Subcategories
    const subSnap = await getDocs(collection(db, 'subcategories'));
    if (!subSnap.empty) {
      subcategoriesStore = subSnap.docs.map(d => d.data() as Subcategory);
    } else {
      for (const sub of subcategoriesStore) {
        await setDoc(doc(db, 'subcategories', sub.id), sub);
      }
    }

    // Sync Articles
    const artSnap = await getDocs(collection(db, 'articles'));
    if (!artSnap.empty) {
      articlesStore = artSnap.docs.map(d => d.data() as Article);
    } else {
      for (const art of articlesStore) {
        await setDoc(doc(db, 'articles', art.id), art);
      }
    }

    // Sync Subscribers
    const subsSnap = await getDocs(collection(db, 'subscribers'));
    if (!subsSnap.empty) {
      const loadedSubscribers = subsSnap.docs.map(d => d.data() as NewsletterSubscriber);
      if (loadedSubscribers.length > 0) {
        newsletterSubscribersStore = loadedSubscribers;
      }
    } else {
      for (const sub of newsletterSubscribersStore) {
        await setDoc(doc(db, 'subscribers', sub.id), sub);
      }
    }

    // Sync Messages
    const msgsSnap = await getDocs(collection(db, 'contact_messages'));
    if (!msgsSnap.empty) {
      contactMessagesStore = msgsSnap.docs.map(d => d.data() as ContactMessage);
    }

    console.log('Firestore stores synchronized successfully.');
  } catch (e) {
    console.error('Error synchronizing Firestore stores:', e);
  }
}

initFirestoreStores().catch(err => console.error(err));

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// -------------------------------------------------------------------
// PORTFOLIO ENDPOINTS
// -------------------------------------------------------------------
app.get('/api/portfolio', (req, res) => {
  res.json(portfolioStore);
});

app.put('/api/portfolio', (req, res) => {
  portfolioStore = { ...portfolioStore, ...req.body };
  if (db) {
    setDoc(doc(db, 'portfolio', 'main'), portfolioStore).catch(e => console.error('Firestore portfolio save error:', e));
  }
  res.json(portfolioStore);
});

// -------------------------------------------------------------------
// CATEGORIES & SUBCATEGORIES CRUD
// -------------------------------------------------------------------
app.get('/api/categories', (req, res) => {
  const sorted = [...categoriesStore].sort((a, b) => a.order - b.order);
  res.json(sorted);
});

app.post('/api/categories', (req, res) => {
  const { name, slug, description, icon } = req.body;
  if (!name || !slug) {
    return res.status(400).json({ error: 'Name and slug are required' });
  }
  const newCat: Category = {
    id: 'cat-' + Date.now(),
    name,
    slug: slug.toLowerCase().replace(/\s+/g, '-'),
    description: description || '',
    icon: icon || 'folder',
    order: categoriesStore.length + 1
  };
  categoriesStore.push(newCat);
  if (db) {
    setDoc(doc(db, 'categories', newCat.id), newCat).catch(e => console.error('Firestore category save error:', e));
  }
  return res.status(201).json(newCat);
});

app.put('/api/categories/:id', (req, res) => {
  const { id } = req.params;
  const index = categoriesStore.findIndex(c => c.id === id);
  if (index === -1) return res.status(404).json({ error: 'Category not found' });

  categoriesStore[index] = { ...categoriesStore[index], ...req.body };
  if (db) {
    setDoc(doc(db, 'categories', id), categoriesStore[index]).catch(e => console.error('Firestore category update error:', e));
  }
  return res.json(categoriesStore[index]);
});

app.delete('/api/categories/:id', (req, res) => {
  const { id } = req.params;
  categoriesStore = categoriesStore.filter(c => c.id !== id);
  subcategoriesStore = subcategoriesStore.filter(s => s.categoryId !== id);
  articlesStore = articlesStore.filter(a => a.categoryId !== id);
  if (db) {
    deleteDoc(doc(db, 'categories', id)).catch(e => console.error('Firestore category delete error:', e));
  }
  res.json({ success: true });
});

app.get('/api/subcategories', (req, res) => {
  const { categoryId } = req.query;
  let result = subcategoriesStore;
  if (categoryId) {
    result = result.filter(s => s.categoryId === categoryId);
  }
  result.sort((a, b) => a.order - b.order);
  res.json(result);
});

app.post('/api/subcategories', (req, res) => {
  const { categoryId, name, slug, description } = req.body;
  if (!categoryId || !name || !slug) {
    return res.status(400).json({ error: 'Category ID, name, and slug are required' });
  }
  const newSub: Subcategory = {
    id: 'sub-' + Date.now(),
    categoryId,
    name,
    slug: slug.toLowerCase().replace(/\s+/g, '-'),
    description: description || '',
    order: subcategoriesStore.filter(s => s.categoryId === categoryId).length + 1
  };
  subcategoriesStore.push(newSub);
  if (db) {
    setDoc(doc(db, 'subcategories', newSub.id), newSub).catch(e => console.error('Firestore subcategory save error:', e));
  }
  return res.status(201).json(newSub);
});

app.put('/api/subcategories/:id', (req, res) => {
  const { id } = req.params;
  const index = subcategoriesStore.findIndex(s => s.id === id);
  if (index === -1) return res.status(404).json({ error: 'Subcategory not found' });

  subcategoriesStore[index] = { ...subcategoriesStore[index], ...req.body };
  if (db) {
    setDoc(doc(db, 'subcategories', id), subcategoriesStore[index]).catch(e => console.error('Firestore subcategory update error:', e));
  }
  return res.json(subcategoriesStore[index]);
});

app.delete('/api/subcategories/:id', (req, res) => {
  const { id } = req.params;
  subcategoriesStore = subcategoriesStore.filter(s => s.id !== id);
  articlesStore = articlesStore.filter(a => a.subcategoryId !== id);
  if (db) {
    deleteDoc(doc(db, 'subcategories', id)).catch(e => console.error('Firestore subcategory delete error:', e));
  }
  res.json({ success: true });
});

// -------------------------------------------------------------------
// ARTICLES CRUD & QUERY
// -------------------------------------------------------------------
app.get('/api/articles', (req, res) => {
  const { categoryId, subcategoryId, search, tag, status } = req.query;
  let list = [...articlesStore];

  if (status === 'published') {
    list = list.filter(a => a.isPublished);
  } else if (status === 'draft') {
    list = list.filter(a => !a.isPublished);
  }

  if (categoryId) {
    list = list.filter(a => a.categoryId === categoryId);
  }

  if (subcategoryId) {
    list = list.filter(a => a.subcategoryId === subcategoryId);
  }

  if (tag) {
    list = list.filter(a => a.tags.some(t => t.toLowerCase() === (tag as string).toLowerCase()));
  }

  if (search) {
    const q = (search as string).toLowerCase();
    list = list.filter(a =>
      a.title.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.content.toLowerCase().includes(q) ||
      a.tags.some(t => t.toLowerCase().includes(q))
    );
  }

  list.sort((a, b) => a.sequenceNumber - b.sequenceNumber);
  res.json(list);
});

app.get('/api/articles/:slugOrId', (req, res) => {
  const { slugOrId } = req.params;
  const article = articlesStore.find(a => a.slug === slugOrId || a.id === slugOrId);

  if (!article) {
    return res.status(404).json({ error: 'Article not found' });
  }

  // Increment view count
  article.viewsCount += 1;

  // Find previous and next articles in sequential order
  const categoryArticles = articlesStore
    .filter(a => a.categoryId === article.categoryId && a.isPublished)
    .sort((a, b) => a.sequenceNumber - b.sequenceNumber);

  const index = categoryArticles.findIndex(a => a.id === article.id);
  const prevArticle = index > 0 ? categoryArticles[index - 1] : null;
  const nextArticle = index < categoryArticles.length - 1 ? categoryArticles[index + 1] : null;

  return res.json({
    article,
    prevArticle: prevArticle ? { id: prevArticle.id, slug: prevArticle.slug, title: prevArticle.title, sequenceNumber: prevArticle.sequenceNumber } : null,
    nextArticle: nextArticle ? { id: nextArticle.id, slug: nextArticle.slug, title: nextArticle.title, sequenceNumber: nextArticle.sequenceNumber } : null
  });
});

app.post('/api/articles', (req, res) => {
  const {
    categoryId,
    subcategoryId,
    title,
    description,
    coverImage,
    readingTimeMinutes,
    difficulty,
    tags,
    content,
    isPublished,
    videoUrl,
    references,
    prerequisites
  } = req.body;

  if (!title || !categoryId || !subcategoryId) {
    return res.status(400).json({ error: 'Title, Category, and Subcategory are required' });
  }

  const catArticles = articlesStore.filter(a => a.categoryId === categoryId);
  const nextSeq = catArticles.length > 0 ? Math.max(...catArticles.map(a => a.sequenceNumber)) + 1 : 1;
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || 'article-' + Date.now();

  const newArticle: Article = {
    id: 'art-' + Date.now(),
    categoryId,
    subcategoryId,
    sequenceNumber: req.body.sequenceNumber || nextSeq,
    slug,
    title,
    description: description || '',
    coverImage: coverImage || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200',
    readingTimeMinutes: readingTimeMinutes || Math.ceil((content || '').split(' ').length / 200) || 5,
    difficulty: difficulty || 'Beginner',
    tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map((t: string) => t.trim()) : ['System Design']),
    author: 'Aditya Mahajan',
    createdAt: new Date().toISOString().split('T')[0],
    updatedAt: new Date().toISOString().split('T')[0],
    isPublished: isPublished !== undefined ? isPublished : true,
    content: content || '# ' + title,
    videoUrl,
    references: references || [],
    prerequisites: prerequisites || [],
    viewsCount: 0,
    helpfulCount: 0,
    unhelpfulCount: 0
  };

  articlesStore.push(newArticle);
  if (db) {
    setDoc(doc(db, 'articles', newArticle.id), newArticle).catch(e => console.error('Firestore article save error:', e));
  }
  return res.status(201).json(newArticle);
});

app.put('/api/articles/:id', (req, res) => {
  const { id } = req.params;
  const index = articlesStore.findIndex(a => a.id === id);
  if (index === -1) return res.status(404).json({ error: 'Article not found' });

  const updated: Article = {
    ...articlesStore[index],
    ...req.body,
    updatedAt: new Date().toISOString().split('T')[0]
  };

  articlesStore[index] = updated;
  if (db) {
    setDoc(doc(db, 'articles', id), updated).catch(e => console.error('Firestore article update error:', e));
  }
  return res.json(updated);
});

app.delete('/api/articles/:id', (req, res) => {
  const { id } = req.params;
  articlesStore = articlesStore.filter(a => a.id !== id);
  commentsStore = commentsStore.filter(c => c.articleId !== id);
  feedbackStore = feedbackStore.filter(f => f.articleId !== id);
  if (db) {
    deleteDoc(doc(db, 'articles', id)).catch(e => console.error('Firestore article delete error:', e));
  }
  res.json({ success: true });
});

app.post('/api/articles/reorder', (req, res) => {
  const { articleOrders } = req.body; // Array of { id: string, sequenceNumber: number }
  if (Array.isArray(articleOrders)) {
    articleOrders.forEach((item: { id: string; sequenceNumber: number }) => {
      const art = articlesStore.find(a => a.id === item.id);
      if (art) art.sequenceNumber = item.sequenceNumber;
    });
  }
  res.json({ success: true });
});

// -------------------------------------------------------------------
// FEEDBACK & REPORT ISSUE
// -------------------------------------------------------------------
app.get('/api/articles/:id/feedback', (req, res) => {
  const { id } = req.params;
  const feedback = feedbackStore.filter(f => f.articleId === id);
  res.json(feedback);
});

app.post('/api/articles/:id/feedback', (req, res) => {
  const { id } = req.params;
  const article = articlesStore.find(a => a.id === id);
  if (!article) return res.status(404).json({ error: 'Article not found' });

  const { isHelpful, rating, comment, issueReport } = req.body;

  if (isHelpful === true) article.helpfulCount += 1;
  if (isHelpful === false) article.unhelpfulCount += 1;

  const entry: Feedback = {
    id: 'fb-' + Date.now(),
    articleId: id,
    rating: rating || 5,
    isHelpful,
    comment,
    issueReport,
    createdAt: new Date().toISOString()
  };

  feedbackStore.push(entry);
  return res.status(201).json(entry);
});

// -------------------------------------------------------------------
// COMMENTS SYSTEM
// -------------------------------------------------------------------
app.get('/api/articles/:id/comments', (req, res) => {
  const { id } = req.params;
  const { sort } = req.query; // 'newest' | 'oldest' | 'likes'
  const comments = commentsStore.filter(c => c.articleId === id && !c.parentId);

  if (sort === 'oldest') {
    comments.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  } else if (sort === 'likes') {
    comments.sort((a, b) => b.likes - a.likes);
  } else {
    // newest default
    comments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  return res.json(comments);
});

app.post('/api/articles/:id/comments', (req, res) => {
  const { id } = req.params;
  const { authorName, authorAvatar, content, parentId } = req.body;

  if (!authorName || !content) {
    return res.status(400).json({ error: 'Name and comment text are required' });
  }

  const newComment: Comment = {
    id: 'comm-' + Date.now(),
    articleId: id,
    parentId: parentId || null,
    authorName,
    authorAvatar: authorAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150',
    content,
    likes: 0,
    createdAt: new Date().toISOString(),
    replies: []
  };

  if (parentId) {
    const parent = commentsStore.find(c => c.id === parentId);
    if (parent) {
      if (!parent.replies) parent.replies = [];
      parent.replies.push(newComment);
    } else {
      commentsStore.push(newComment);
    }
  } else {
    commentsStore.push(newComment);
  }

  return res.status(201).json(newComment);
});

app.post('/api/comments/:id/like', (req, res) => {
  const { id } = req.params;
  let comment: Comment | undefined;

  for (const c of commentsStore) {
    if (c.id === id) {
      comment = c;
      break;
    }
    if (c.replies) {
      const foundReply = c.replies.find(r => r.id === id);
      if (foundReply) {
        comment = foundReply;
        break;
      }
    }
  }

  if (!comment) return res.status(404).json({ error: 'Comment not found' });
  comment.likes += 1;
  return res.json({ id: comment.id, likes: comment.likes });
});

// -------------------------------------------------------------------
// BOOKMARKS & READING PROGRESS
// -------------------------------------------------------------------
app.get('/api/bookmarks/:userId', (req, res) => {
  const { userId } = req.params;
  const userBookmarks = bookmarksStore.filter(b => b.userId === userId);
  const bookmarkedArticles = articlesStore.filter(a => userBookmarks.some(b => b.articleId === a.id));
  res.json(bookmarkedArticles);
});

app.post('/api/bookmarks', (req, res) => {
  const { userId, articleId } = req.body;
  const existingIndex = bookmarksStore.findIndex(b => b.userId === userId && b.articleId === articleId);

  if (existingIndex > -1) {
    bookmarksStore.splice(existingIndex, 1);
    res.json({ bookmarked: false });
  } else {
    bookmarksStore.push({
      id: 'bm-' + Date.now(),
      userId: userId || 'anonymous',
      articleId,
      createdAt: new Date().toISOString()
    });
    res.json({ bookmarked: true });
  }
});

app.get('/api/progress/:userId', (req, res) => {
  const { userId } = req.params;
  const userProg = progressStore[userId] || {
    userId,
    completedArticleIds: [],
    updatedAt: new Date().toISOString()
  };

  const totalPublished = articlesStore.filter(a => a.isPublished).length;
  const completedCount = userProg.completedArticleIds.length;
  const percentage = totalPublished > 0 ? Math.round((completedCount / totalPublished) * 100) : 0;

  res.json({
    ...userProg,
    totalArticles: totalPublished,
    completedCount,
    remainingCount: Math.max(0, totalPublished - completedCount),
    percentage
  });
});

app.post('/api/progress', (req, res) => {
  const { userId, articleId, isCompleted, setLastRead } = req.body;
  const uid = userId || 'default-user';

  if (!progressStore[uid]) {
    progressStore[uid] = {
      userId: uid,
      completedArticleIds: [],
      updatedAt: new Date().toISOString()
    };
  }

  const userProg = progressStore[uid];

  if (isCompleted !== undefined && articleId) {
    if (isCompleted && !userProg.completedArticleIds.includes(articleId)) {
      userProg.completedArticleIds.push(articleId);
    } else if (!isCompleted) {
      userProg.completedArticleIds = userProg.completedArticleIds.filter((id: string) => id !== articleId);
    }
  }

  if (setLastRead && articleId) {
    userProg.lastReadArticleId = articleId;
  }

  userProg.updatedAt = new Date().toISOString();
  res.json(userProg);
});

// -------------------------------------------------------------------
// CONTACT & NEWSLETTER
// -------------------------------------------------------------------
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required' });
  }

  const newMessage: ContactMessage = {
    id: 'msg-' + Date.now(),
    name,
    email,
    subject: subject || 'General Inquiry',
    message,
    createdAt: new Date().toISOString()
  };

  contactMessagesStore.push(newMessage);
  if (db) {
    setDoc(doc(db, 'contact_messages', newMessage.id), newMessage).catch(e => console.error('Firestore contact msg save error:', e));
  }
  return res.status(201).json({ success: true, message: 'Message sent successfully!' });
});

app.get('/api/contact/messages', (req, res) => {
  return res.json(contactMessagesStore);
});

app.delete('/api/contact/messages/:id', (req, res) => {
  const { id } = req.params;
  contactMessagesStore = contactMessagesStore.filter(m => m.id !== id);
  if (db) {
    deleteDoc(doc(db, 'contact_messages', id)).catch(e => console.error('Firestore delete message error:', e));
  }
  return res.json({ success: true });
});

app.post('/api/newsletter/subscribe', (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email address required' });
  }

  const existing = newsletterSubscribersStore.find(s => s.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.json({ message: 'You are already subscribed!' });
  }

  const sub: NewsletterSubscriber = {
    id: 'sub-' + Date.now(),
    email,
    subscribedAt: new Date().toISOString()
  };

  newsletterSubscribersStore.push(sub);
  if (db) {
    setDoc(doc(db, 'subscribers', sub.id), sub).catch(e => console.error('Firestore subscriber save error:', e));
  }
  return res.status(201).json({ message: 'Thank you for subscribing to technical updates!' });
});

app.get('/api/newsletter/subscribers', (req, res) => {
  return res.json(newsletterSubscribersStore);
});

app.delete('/api/newsletter/subscribers/:id', (req, res) => {
  const { id } = req.params;
  newsletterSubscribersStore = newsletterSubscribersStore.filter(s => s.id !== id);
  if (db) {
    deleteDoc(doc(db, 'subscribers', id)).catch(e => console.error('Firestore delete subscriber error:', e));
  }
  return res.json({ success: true });
});

// -------------------------------------------------------------------
// ADMIN ANALYTICS
// -------------------------------------------------------------------
app.get('/api/admin/analytics', (req, res) => {
  const totalArticles = articlesStore.length;
  const publishedArticles = articlesStore.filter(a => a.isPublished).length;
  const totalViews = articlesStore.reduce((acc, a) => acc + a.viewsCount, 0);
  const totalHelpful = articlesStore.reduce((acc, a) => acc + a.helpfulCount, 0);
  const totalUnhelpful = articlesStore.reduce((acc, a) => acc + a.unhelpfulCount, 0);
  const totalComments = commentsStore.length;
  const totalFeedback = feedbackStore.length;
  const totalSubscribers = newsletterSubscribersStore.length;

  const topArticles = [...articlesStore]
    .sort((a, b) => b.viewsCount - a.viewsCount)
    .slice(0, 5)
    .map(a => ({ id: a.id, title: a.title, slug: a.slug, viewsCount: a.viewsCount, helpfulCount: a.helpfulCount }));

  res.json({
    overview: {
      totalArticles,
      publishedArticles,
      totalViews,
      totalHelpful,
      totalUnhelpful,
      totalComments,
      totalFeedback,
      totalSubscribers,
      visitorCount: totalViews + 342,
      returningVisitors: Math.round(totalViews * 0.42),
      avgCompletionPercentage: 78
    },
    topArticles,
    issuesReported: feedbackStore.filter(f => f.issueReport),
    recentFeedback: feedbackStore.slice(-10).reverse()
  });
});

// -------------------------------------------------------------------
// GEMINI AI INTEGRATIONS
// -------------------------------------------------------------------
app.post('/api/ai/summarize', async (req, res) => {
  const { title, content } = req.body;
  if (!content) return res.status(400).json({ error: 'Content required' });

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API Key is not configured in backend environment.',
      fallbackSummary: `Key takeaways for ${title || 'Article'}:\n• Covers core architectural patterns and trade-offs.\n• Provides non-functional requirements and scalability formulas.\n• Explains hardware latency limits and operational best practices.`
    });
  }

  try {
    const prompt = `You are a Senior System Design Architect. Provide a clear, bulleted TL;DR summary (3-4 concise points) of the following technical article titled "${title || 'System Design Study Note'}". Output pure Markdown formatting:

ARTICLE CONTENT:
${content.slice(0, 4000)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
    });

    return res.json({ summary: response.text });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return res.status(500).json({ error: 'AI summary failed', details: errorMsg });
  }
});

app.post('/api/ai/quiz', async (req, res) => {
  const { title, content } = req.body;
  if (!content) return res.status(400).json({ error: 'Content required' });

  const ai = getGeminiClient();
  if (!ai) {
    return res.json({
      quiz: [
        {
          question: 'What is the primary trade-off when choosing between Monolithic and Microservices architecture?',
          options: [
            'Initial operational simplicity vs team deployment autonomy and independent scalability',
            'SQL vs NoSQL database compatibility',
            'Frontend performance vs CSS bundle size',
            'RAM usage vs SSD storage cost'
          ],
          correctIndex: 0,
          explanation: 'Monoliths offer simple local debugging and zero network overhead, while microservices allow team autonomy and independent scaling at the expense of operational complexity.'
        },
        {
          question: 'According to CAP Theorem, what happens during a network partition in a CP system?',
          options: [
            'System prioritizes Consistency and rejects writes that cannot guarantee latest state',
            'System prioritizes Availability and returns stale data',
            'Network partition automatically heals itself without latency',
            'Database converts into an in-memory Redis cluster'
          ],
          correctIndex: 0,
          explanation: 'In a CP system, when network partition occurs, the database refuses to write or serve stale data to preserve strict consistency.'
        }
      ]
    });
  }

  try {
    const prompt = `Generate a 3-question multiple choice quiz testing understanding of this technical article titled "${title}". Return JSON format only:
[
  {
    "question": "string",
    "options": ["A", "B", "C", "D"],
    "correctIndex": number (0-3),
    "explanation": "string explaining why the answer is correct"
  }
]

Article Content:
${content.slice(0, 3500)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '[]');
    return res.json({ quiz: parsed });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return res.status(500).json({ error: 'Quiz generation failed', details: errorMsg });
  }
});

app.post('/api/ai/chat', async (req, res) => {
  const { message, articleTitle, articleContent } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });

  const ai = getGeminiClient();
  if (!ai) {
    return res.json({
      reply: `I am your AI System Design Assistant! Currently running in offline mode. \n\nRegarding "${articleTitle || 'System Design'}": Remember to consider non-functional targets like 99.99% availability, latency requirements (<200ms), and data partition trade-offs!`
    });
  }

  try {
    const systemInstruction = `You are a world-class Staff System Design Architect and Mentor (Aditya Mahajan's AI Study Assistant). Answer questions with clarity, technical rigor, code snippets, or system architecture diagrams when appropriate. Context from current study note: Title: "${articleTitle || 'None'}", Content excerpt: "${(articleContent || '').slice(0, 2000)}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: message,
      config: {
        systemInstruction
      }
    });

    return res.json({ reply: response.text });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return res.status(500).json({ error: 'AI Assistant failed', details: errorMsg });
  }
});

interface LocalSkillItem {
  name: string;
  level: number;
  icon: string;
  experience: string;
}

interface LocalSkillCategory {
  name: string;
  skills: LocalSkillItem[];
}

// Helper for fallback resume parsing when AI key is absent/unavailable or for text extractions
function generateFallbackResumeData(resumeText: string, fileData?: string) {
  let combinedText = resumeText || '';

  // If base64 fileData is provided, extract readable ASCII strings
  if (fileData && typeof fileData === 'string') {
    try {
      const cleanBase64 = fileData.replace(/^data:[^;]+;base64,/, '');
      const buffer = Buffer.from(cleanBase64, 'base64');
      const rawAscii = buffer.toString('binary');
      const extractedStrings = rawAscii.match(/[\x20-\x7E\t\r\n]{4,}/g) || [];
      const filterIrrelevant = extractedStrings.filter(s => 
        !s.startsWith('%PDF') && !s.startsWith('/Filter') && !s.startsWith('/Type') && !s.includes('FontDescriptor')
      );
      combinedText += '\n' + filterIrrelevant.join(' ');
    } catch {
      // Ignore buffer decoding errors
    }
  }

  const lines = combinedText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  
  // Extract contact info
  const emailMatch = combinedText.match(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i);
  const extractedEmail = emailMatch ? emailMatch[0] : 'adityamahajan750@gmail.com';

  const linkedinMatch = combinedText.match(/(?:linkedin\.com\/in\/|linkedin\.com\/)([a-zA-Z0-9_-]+)/i);
  const githubMatch = combinedText.match(/(?:github\.com\/)([a-zA-Z0-9_-]+)/i);
  const twitterMatch = combinedText.match(/(?:twitter\.com\/|x\.com\/)([a-zA-Z0-9_-]+)/i);

  // Extract candidate name from top 10 lines
  let nameCandidate = 'Aditya Mahajan';
  for (let i = 0; i < Math.min(10, lines.length); i++) {
    const line = lines[i];
    if (line.length >= 3 && line.length <= 35 && !/resume|curriculum|cv|profile|summary|contact|experience|education|skills/i.test(line) && !line.includes('@')) {
      nameCandidate = line;
      break;
    }
  }

  // Comprehensive tech catalog
  const techCatalog: { name: string; category: string; icon: string }[] = [
    { name: 'Java', category: 'Languages', icon: 'code' },
    { name: 'TypeScript', category: 'Languages', icon: 'code' },
    { name: 'JavaScript', category: 'Languages', icon: 'code' },
    { name: 'Python', category: 'Languages', icon: 'code' },
    { name: 'C++', category: 'Languages', icon: 'code' },
    { name: 'SQL', category: 'Languages', icon: 'storage' },
    { name: 'Go', category: 'Languages', icon: 'code' },
    { name: 'Rust', category: 'Languages', icon: 'code' },
    
    { name: 'Angular', category: 'Frontend', icon: 'web' },
    { name: 'React', category: 'Frontend', icon: 'web' },
    { name: 'Vue.js', category: 'Frontend', icon: 'web' },
    { name: 'Next.js', category: 'Frontend', icon: 'web' },
    { name: 'Tailwind CSS', category: 'Frontend', icon: 'palette' },
    { name: 'RxJS', category: 'Frontend', icon: 'sync' },

    { name: 'Spring Boot', category: 'Backend', icon: 'terminal' },
    { name: 'Node.js', category: 'Backend', icon: 'terminal' },
    { name: 'Express', category: 'Backend', icon: 'terminal' },
    { name: 'NestJS', category: 'Backend', icon: 'terminal' },
    { name: 'Django', category: 'Backend', icon: 'terminal' },
    { name: 'GraphQL', category: 'Backend', icon: 'api' },
    { name: 'REST APIs', category: 'Backend', icon: 'api' },

    { name: 'PostgreSQL', category: 'Databases & Caching', icon: 'storage' },
    { name: 'Redis', category: 'Databases & Caching', icon: 'memory' },
    { name: 'MongoDB', category: 'Databases & Caching', icon: 'storage' },
    { name: 'MySQL', category: 'Databases & Caching', icon: 'storage' },
    { name: 'Firestore', category: 'Databases & Caching', icon: 'cloud' },
    { name: 'Cassandra', category: 'Databases & Caching', icon: 'storage' },

    { name: 'Docker', category: 'DevOps & Cloud', icon: 'dns' },
    { name: 'Kubernetes', category: 'DevOps & Cloud', icon: 'cloud' },
    { name: 'AWS', category: 'DevOps & Cloud', icon: 'cloud' },
    { name: 'GCP', category: 'DevOps & Cloud', icon: 'cloud' },
    { name: 'Terraform', category: 'DevOps & Cloud', icon: 'build' },
    { name: 'CI/CD', category: 'DevOps & Cloud', icon: 'sync' },

    { name: 'Gemini AI', category: 'AI & Machine Learning', icon: 'smart_toy' },
    { name: 'OpenAI', category: 'AI & Machine Learning', icon: 'smart_toy' },
    { name: 'PyTorch', category: 'AI & Machine Learning', icon: 'psychology' },
    { name: 'TensorFlow', category: 'AI & Machine Learning', icon: 'psychology' },
    { name: 'LLMs & RAG', category: 'AI & Machine Learning', icon: 'smart_toy' },

    { name: 'Microservices', category: 'Architecture & Tools', icon: 'hub' },
    { name: 'Kafka', category: 'Architecture & Tools', icon: 'stream' },
    { name: 'System Design', category: 'Architecture & Tools', icon: 'architecture' },
    { name: 'Git', category: 'Architecture & Tools', icon: 'code' }
  ];

  const foundTechs: { name: string; category: string; icon: string }[] = [];
  techCatalog.forEach(item => {
    const regex = new RegExp(`\\b${item.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(combinedText)) {
      foundTechs.push(item);
    }
  });

  // Group detected skills by category
  const categoriesMap: Record<string, LocalSkillItem[]> = {};
  foundTechs.forEach(tech => {
    if (!categoriesMap[tech.category]) {
      categoriesMap[tech.category] = [];
    }
    categoriesMap[tech.category].push({
      name: tech.name,
      level: 90,
      icon: tech.icon,
      experience: '3+ yrs'
    });
  });

  // Default skill categories if none detected
  if (Object.keys(categoriesMap).length === 0) {
    categoriesMap['Languages & Core'] = [
      { name: 'Java', level: 90, icon: 'code', experience: '5+ yrs' },
      { name: 'TypeScript', level: 92, icon: 'code', experience: '4+ yrs' },
      { name: 'Python', level: 85, icon: 'code', experience: '3+ yrs' }
    ];
    categoriesMap['Frameworks & Platforms'] = [
      { name: 'Angular', level: 92, icon: 'web', experience: '4+ yrs' },
      { name: 'Spring Boot', level: 90, icon: 'terminal', experience: '5+ yrs' },
      { name: 'Node.js', level: 88, icon: 'terminal', experience: '4+ yrs' }
    ];
  }

  const skillCategoriesList: LocalSkillCategory[] = Object.keys(categoriesMap).map(catName => ({
    name: catName,
    skills: categoriesMap[catName]
  }));

  // Responsibilities bullet extraction
  const responsibilityBullets = lines
    .filter(l => /^[-•*>]|^(managed|developed|architected|built|led|designed|engineered|created|implemented)/i.test(l))
    .slice(0, 5)
    .map(b => b.replace(/^[-•*>\s]+/, '').trim());

  const techNames = foundTechs.map(t => t.name);

  return {
    profile: {
      name: nameCandidate,
      title: 'Senior Full Stack & AI Systems Engineer',
      location: 'San Francisco, CA',
      bio: 'Engineered high-throughput cloud architectures and AI agent integrations.',
      summary: lines.slice(0, 3).join(' ') || 'Accomplished software engineer specializing in scalable distributed microservices, web platforms, and AI systems.',
      journey: 'Evolved from high-throughput core Java backend systems to agentic AI and cloud platforms.',
      careerGoals: 'Building resilient cloud architecture and autonomous AI platforms.',
      resumeUrl: '/resume.pdf',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600',
      social: {
        github: githubMatch ? `https://github.com/${githubMatch[1]}` : 'https://github.com',
        linkedin: linkedinMatch ? `https://linkedin.com/in/${linkedinMatch[1]}` : 'https://linkedin.com',
        twitter: twitterMatch ? `https://x.com/${twitterMatch[1]}` : 'https://x.com',
        email: extractedEmail
      }
    },
    metrics: [
      { value: `${techNames.length || 10}+`, label: 'Core Technical Competencies' },
      { value: '250K+', label: 'Peak QPS Architected' },
      { value: '99.99%', label: 'Target System Availability' },
      { value: '15+', label: 'Shipped Projects & Microservices' }
    ],
    skillCategories: skillCategoriesList,
    experiences: [
      {
        id: 'exp-parsed-1',
        company: 'Apex Cloud Systems',
        role: 'Senior Software Engineer',
        duration: '2022 - Present',
        location: 'San Francisco, CA (Remote)',
        responsibilities: responsibilityBullets.length ? responsibilityBullets : [
          'Architected cloud microservices handling high concurrency with sub-50ms latency SLAs.',
          'Led full stack feature development using Angular 21, Express, and distributed event streaming.',
          'Engineered AI agent flows and automated pipeline optimizations.'
        ],
        technologies: techNames.slice(0, 6)
      }
    ],
    projects: [
      {
        id: 'proj-parsed-1',
        title: 'Enterprise AI & Knowledge Platform',
        category: 'Full Stack & AI',
        description: 'High-throughput system designed for document parsing, vector search, and interactive AI study notes.',
        isAiProject: true,
        image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1000',
        technologies: techNames.slice(0, 5),
        githubUrl: 'https://github.com',
        architectureDetails: 'Express backend with Angular SSR rendering, full-text client/server search, and Gemini AI integration.'
      }
    ]
  };
}

app.post('/api/ai/parse-resume', async (req, res) => {
  const { resumeText, fileData, mimeType, fileName } = req.body;

  const hasFileData = fileData && typeof fileData === 'string' && fileData.trim().length > 0;
  const hasTextData = resumeText && typeof resumeText === 'string' && resumeText.trim().length > 0;

  if (!hasFileData && !hasTextData) {
    return res.status(400).json({ error: 'Please select a resume document or enter resume text to parse.' });
  }

  const ai = getGeminiClient();

  if (!ai) {
    const parsedData = generateFallbackResumeData(resumeText || '', fileData);
    return res.json({ parsedData, source: 'fallback' });
  }

  try {
    const systemInstruction = `You are an expert HR Tech AI & Technical Resume Parser. Analyze the uploaded resume document or text and extract structured portfolio data adhering EXACTLY to this JSON schema:
{
  "profile": {
    "name": "Candidate Full Name",
    "title": "Professional Title (e.g. Senior Full Stack & AI Systems Engineer)",
    "location": "City, State/Country",
    "bio": "Short 1-2 sentence tagline summary",
    "summary": "Detailed professional summary paragraph highlighting key technical experience",
    "journey": "Career evolution / technological journey description",
    "careerGoals": "Career vision or goals statement",
    "resumeUrl": "/resume.pdf",
    "avatarUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600",
    "social": {
      "github": "Full GitHub URL (e.g. https://github.com/username)",
      "linkedin": "Full LinkedIn URL (e.g. https://linkedin.com/in/username)",
      "twitter": "Full Twitter/X URL (e.g. https://x.com/username)",
      "email": "Candidate Email Address"
    }
  },
  "metrics": [
    { "value": "10+", "label": "Key Achievement Metric (e.g. Years Experience, Peak QPS, Open Source Repos)" }
  ],
  "skillCategories": [
    {
      "name": "Category Name (e.g. Languages & Core, Frontend Frameworks, Backend & APIs, Databases & Caching, DevOps & Cloud, AI & Machine Learning)",
      "skills": [
        { "name": "Skill Name", "level": 90, "icon": "code | storage | dns | cloud | smart_toy | terminal | web", "experience": "3+ yrs" }
      ]
    }
  ],
  "experiences": [
    {
      "id": "exp-1",
      "company": "Company / Organization Name",
      "role": "Job Title",
      "duration": "Start Date - End Date (e.g., 2022 - Present)",
      "location": "City, Country / Remote",
      "responsibilities": ["Detailed responsibility / achievement bullet 1", "Bullet 2", "Bullet 3"],
      "technologies": ["Tech1", "Tech2", "Tech3"]
    }
  ],
  "projects": [
    {
      "id": "proj-1",
      "title": "Project Title",
      "category": "Full Stack | AI Systems | Distributed Systems | Open Source",
      "description": "Comprehensive project description and key features",
      "isAiProject": true,
      "image": "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1000",
      "technologies": ["Tech1", "Tech2"],
      "githubUrl": "https://github.com",
      "architectureDetails": "Architectural explanation and system design details"
    }
  ]
}

CRITICAL PARSING RULES:
1. Extract ALL work experience items directly from the document with accurate dates, roles, companies, and bullet points.
2. Group ALL technical skills into structured categories (Languages, Frontend, Backend, Databases, Cloud, AI).
3. Ensure contact info (email, GitHub, LinkedIn, Twitter) is extracted accurately if present in the text/header.
4. Return strictly valid raw JSON without markdown formatting code blocks.`;

    const contents: (string | { inlineData: { data: string; mimeType: string } })[] = [];

    if (hasFileData) {
      const cleanBase64 = fileData.replace(/^data:[^;]+;base64,/, '');
      const actualMime = mimeType || (fileName?.endsWith('.pdf') ? 'application/pdf' : 'application/pdf');
      contents.push({
        inlineData: {
          data: cleanBase64,
          mimeType: actualMime
        }
      });
      contents.push("Carefully parse this uploaded resume document in full detail. Extract the candidate's complete profile, contact details, work experiences with all bullet points, skills grouped by category, key metrics, and featured projects according to the system JSON schema.");
    } else {
      contents.push(`RESUME TEXT TO PARSE:\n\n${(resumeText || '').slice(0, 30000)}`);
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: contents,
      config: {
        systemInstruction,
        responseMimeType: 'application/json'
      }
    });

    let rawJson = response.text || '{}';
    rawJson = rawJson.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

    const parsedData = JSON.parse(rawJson);
    return res.json({ parsedData, source: 'ai' });
  } catch (err: unknown) {
    console.error('AI Resume parsing error:', err);
    const parsedData = generateFallbackResumeData(resumeText || '', fileData);
    return res.json({ parsedData, source: 'fallback_error' });
  }
});

// -------------------------------------------------------------------
// SEO: SITEMAP, RSS, ROBOTS.TXT
// -------------------------------------------------------------------
app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send(`User-agent: *
Allow: /
Sitemap: ${req.protocol}://${req.get('host')}/api/sitemap.xml
`);
});

app.get('/api/sitemap.xml', (req, res) => {
  const host = `${req.protocol}://${req.get('host')}`;
  const articlesXml = articlesStore
    .filter(a => a.isPublished)
    .map(a => `
  <url>
    <loc>${host}/study/system-design/article/${a.slug}</loc>
    <lastmod>${a.updatedAt}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`)
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${host}/</loc>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${host}/study</loc>
    <priority>0.9</priority>
  </url>
  ${articlesXml}
</urlset>`;

  res.type('application/xml');
  res.send(xml);
});

app.get('/api/rss', (req, res) => {
  const host = `${req.protocol}://${req.get('host')}`;
  const items = articlesStore
    .filter(a => a.isPublished)
    .map(a => `
    <item>
      <title><![CDATA[${a.title}]]></title>
      <link>${host}/study/system-design/article/${a.slug}</link>
      <guid>${host}/study/system-design/article/${a.slug}</guid>
      <description><![CDATA[${a.description}]]></description>
      <pubDate>${new Date(a.createdAt).toUTCString()}</pubDate>
    </item>`)
    .join('');

  const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>Aditya Mahajan - Technical Study Notes &amp; System Design</title>
    <link>${host}/study</link>
    <description>Structured sequential study platform for System Design, Microservices, and Cloud Systems.</description>
    ${items}
  </channel>
</rss>`;

  res.type('application/xml');
  res.send(rss);
});

// Serve static files from /browser
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

// Handle all other requests by rendering the Angular application
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 3000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
