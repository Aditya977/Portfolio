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

export interface Feedback {
  id: string;
  articleId: string;
  rating: number; // 1-5
  isHelpful?: boolean;
  comment?: string;
  issueReport?: {
    type: 'Typo' | 'Wrong Information' | 'Broken Code' | 'Broken Link' | 'Other';
    details: string;
  };
  createdAt: string;
}

export interface Comment {
  id: string;
  articleId: string;
  parentId?: string | null;
  authorName: string;
  authorAvatar: string;
  content: string;
  likes: number;
  createdAt: string;
  replies?: Comment[];
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface UserProgress {
  userId: string;
  completedArticleIds: string[];
  lastReadArticleId?: string;
  updatedAt: string;
}

export interface ReadingProgress {
  userId: string;
  completedArticleIds: string[];
  lastReadArticleId?: string;
  updatedAt: string;
}

export interface Bookmark {
  id: string;
  userId: string;
  articleId: string;
  createdAt: string;
}

export interface PortfolioMetric {
  value: string;
  label: string;
}

export interface PortfolioData {
  metrics: PortfolioMetric[];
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
  skillCategories: {
    name: string;
    skills: { name: string; level: number; icon: string; experience: string }[];
  }[];
  experiences: {
    id: string;
    company: string;
    role: string;
    duration: string;
    location: string;
    responsibilities: string[];
    technologies: string[];
  }[];
  projects: {
    id: string;
    title: string;
    description: string;
    category: string;
    isAiProject: boolean;
    image: string;
    technologies: string[];
    githubUrl: string;
    liveUrl: string;
    architectureDetails?: string;
  }[];
}

// Default pre-populated portfolio and study notes database
export const initialCategories: Category[] = [
  { id: 'cat-sys-design', name: 'System Design', slug: 'system-design', description: 'Architecting scalable, distributed, and resilient software systems.', icon: 'architecture', order: 1 },
  { id: 'cat-dsa', name: 'Data Structures & Algorithms', slug: 'dsa', description: 'Core algorithmic patterns, problem-solving techniques, and space-time complexity.', icon: 'code', order: 2 },
  { id: 'cat-db', name: 'Database Systems', slug: 'database', description: 'Relational & NoSQL internals, indexing, query optimization, and storage engines.', icon: 'storage', order: 3 },
  { id: 'cat-java', name: 'Java Internals', slug: 'java', description: 'JVM memory management, concurrency models, bytecode, and modern Java features.', icon: 'coffee', order: 4 },
  { id: 'cat-spring', name: 'Spring Boot', slug: 'spring-boot', description: 'Enterprise microservices, Spring Security, Data JPA, and Reactive Spring.', icon: 'settings_suggest', order: 5 },
  { id: 'cat-microservices', name: 'Microservices', slug: 'microservices', description: 'Service discovery, API gateways, event-driven messaging, and resilience patterns.', icon: 'hub', order: 6 },
  { id: 'cat-ml-ai', name: 'AI & Machine Learning', slug: 'ai-ml', description: 'LLM agents, RAG pipelines, vector embeddings, and neural network fundamentals.', icon: 'smart_toy', order: 7 },
  { id: 'cat-os', name: 'Operating Systems', slug: 'operating-system', description: 'Process management, memory paging, file systems, and Linux kernel fundamentals.', icon: 'terminal', order: 8 },
  { id: 'cat-networks', name: 'Computer Networks', slug: 'computer-networks', description: 'TCP/IP, HTTP/3, TLS handshake, DNS, and socket programming.', icon: 'lan', order: 9 },
];

export const initialSubcategories: Subcategory[] = [
  { id: 'sub-sys-basics', categoryId: 'cat-sys-design', name: 'Basics', slug: 'basics', description: 'Foundational concepts in distributed software design.', order: 1 },
  { id: 'sub-sys-medium', categoryId: 'cat-sys-design', name: 'Medium', slug: 'medium', description: 'Core components: Load Balancers, Caches, Sharding, Message Queues.', order: 2 },
  { id: 'sub-sys-hard', categoryId: 'cat-sys-design', name: 'Hard', slug: 'hard', description: 'Advanced distributed consensus, rate limiters, and Sagas.', order: 3 },
];

export const initialArticles: Article[] = [
  {
    id: 'art-01',
    categoryId: 'cat-sys-design',
    subcategoryId: 'sub-sys-basics',
    sequenceNumber: 1,
    slug: 'what-is-system-design',
    title: '01. What is System Design?',
    description: 'An architectural introduction to designing scalable distributed systems, functional vs non-functional requirements, and trade-offs.',
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200&auto=format&fit=crop',
    readingTimeMinutes: 8,
    difficulty: 'Beginner',
    tags: ['System Design', 'Architecture', 'Scalability'],
    author: 'Aditya Mahajan',
    createdAt: '2026-03-10',
    updatedAt: '2026-07-15',
    isPublished: true,
    viewsCount: 1420,
    helpfulCount: 98,
    unhelpfulCount: 2,
    references: [
      { title: 'Designing Data-Intensive Applications by Martin Kleppmann', url: 'https://dataintensive.net/' },
      { title: 'Google System Design Principles', url: 'https://cloud.google.com/architecture' }
    ],
    prerequisites: ['Basic Understanding of Client-Server Architecture'],
    videoUrl: 'https://www.youtube.com/embed/SqsRpe63630',
    content: `# What is System Design?

System design is the process of defining the architecture, components, modules, interfaces, and data for a system to satisfy specified requirements. It is the bridge between product requirements and reliable engineering execution.

> **Key Rule**: System design is never about finding the single "perfect" solution. It is always about managing trade-offs between simplicity, scalability, reliability, cost, and speed of development.

---

## 1. Functional vs Non-Functional Requirements

When designing any system (e.g., WhatsApp, Uber, Twitter), we split requirements into two distinct pillars:

### Functional Requirements (What the system DOES)
- Users can post tweets (up to 280 characters).
- Users can follow other accounts.
- Users can view a real-time timeline feed.

### Non-Functional Requirements (How the system PERFORMS)
- **High Availability**: 99.99% uptime (four nines).
- **Low Latency**: Timeline generation under 200ms.
- **Consistency vs Availability**: Eventual consistency is acceptable for timeline reads, but strict consistency is required for account authentication.
- **Scalability**: Must support 500 million daily active users and 100,000 tweets per second during peak traffic.

---

## 2. High-Level Architecture Overview

A modern web application architecture consists of multiple decoupled layers:

~~~
[ Client App / Browser ] ──HTTP/3──> [ CDN & Edge Firewall ]
                                              │
                                       [ Load Balancer ]
                                              │
                         ┌────────────────────┼────────────────────┐
                         ▼                    ▼                    ▼
                 [ App Server 1 ]     [ App Server 2 ]     [ App Server 3 ]
                         │                    │                    │
                         ├────────────────────┼────────────────────┤
                         ▼                    ▼                    ▼
                  [ Redis Cache ]     [ Message Queue ]    [ Primary DB ]
                                              │                    │
                                       [ Worker Nodes ]    [ Read Replicas ]
~~~

---

## 3. Key Latency Metrics to Know

As a system architect, keep these hardware latency numbers top of mind:

| Operation | Typical Time |
| :--- | :--- |
| L1 Cache Reference | 0.5 ns |
| Main Memory (RAM) Read | 100 ns |
| Read 1 MB sequentially from NVMe SSD | 250 µs |
| Read 1 MB sequentially from Disk | 20 ms |
| Network packet roundtrip (US East to US West) | 150 ms |

---

## 4. Code Example: Basic Rate Limit Check

~~~typescript
interface RateLimiterConfig {
  maxRequests: number;
  windowSeconds: number;
}

export class SimpleRateLimiter {
  private requestsMap = new Map<string, number[]>();

  constructor(private config: RateLimiterConfig) {}

  public isAllowed(clientId: string): boolean {
    const now = Date.now();
    const windowStart = now - this.config.windowSeconds * 1000;
    
    let timestamps = this.requestsMap.get(clientId) || [];
    // Filter timestamps within current window
    timestamps = timestamps.filter(ts => ts > windowStart);
    
    if (timestamps.length < this.config.maxRequests) {
      timestamps.push(now);
      this.requestsMap.set(clientId, timestamps);
      return true;
    }
    
    return false;
  }
}
~~~

> **Tip**: Always quantify your system's scale before picking databases or frameworks. Calculate QPS (Queries Per Second), storage per day, and network bandwidth upfront!`
  },
  {
    id: 'art-02',
    categoryId: 'cat-sys-design',
    subcategoryId: 'sub-sys-basics',
    sequenceNumber: 2,
    slug: 'monolith-vs-microservices',
    title: '02. Monolith vs Microservices Architecture',
    description: 'Comparing monolithic applications with microservices architectures, service boundary decomposition, and communication protocols.',
    coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=1200&auto=format&fit=crop',
    readingTimeMinutes: 10,
    difficulty: 'Beginner',
    tags: ['Microservices', 'Monolith', 'Architecture'],
    author: 'Aditya Mahajan',
    createdAt: '2026-03-12',
    updatedAt: '2026-07-16',
    isPublished: true,
    viewsCount: 1180,
    helpfulCount: 85,
    unhelpfulCount: 1,
    videoUrl: 'https://www.youtube.com/embed/1uoVZZQ_yCA',
    content: `# Monolith vs Microservices Architecture

Architects face a crucial decision early in a product lifecycle: Should we build a unified Monolithic system or decompose into Microservices?

---

## 1. Architectural Comparison

### Monolithic Architecture
In a monolith, all business functions (Authentication, Catalog, Payments, Notifications) reside in a single codebase compiled into one deployable artifact.

**Pros:**
- Simple deployment & local debugging.
- Cross-cutting concerns (logging, security) handled once.
- Zero network latency for inter-component function calls.

**Cons:**
- Tightly coupled codebase slows team velocity as headcount grows.
- Single point of failure: A memory leak in PDF generation crashes entire server.
- Fixed tech stack choices for all modules.

### Microservices Architecture
Microservices break application capabilities into small, independently deployable services communicating over lightweight APIs (gRPC, REST, Kafka).

~~~
                     [ API Gateway ]
                            │
         ┌──────────────────┼──────────────────┐
         ▼                  ▼                  ▼
  [ User Service ]  [ Order Service ]  [ Payment Service ]
         │                  │                  │
   (User Postgres)   (Order Mongo)      (Redis Cache)
~~~

**Pros:**
- Autonomous team ownership and deployment pipelines.
- Independent scaling of hot services (e.g., scale Order Service during sale).
- Polyglot persistence: Pick the right DB for each domain.

**Cons:**
- Operational complexity (K8s, service mesh, distributed tracing).
- Network latency overhead & partial failure modes.
- Distributed transactions require Saga pattern instead of ACID DB locks.

---

## 2. Decision Matrix

| Dimension | Monolith | Microservices |
| :--- | :--- | :--- |
| **Team Size** | 1 - 15 Developers | 20+ Developers / Multiple Squads |
| **Domain Maturity** | High Uncertainty (Startup) | Clear Domain Boundaries (Domain-Driven Design) |
| **Deployment Frequency** | Weekly / Bi-weekly | Multiple times daily |
| **Infrastructure Overhead** | Minimal (Standard VM or Docker) | High (Kubernetes, Envoy, Prometheus, Jaeger) |

---

## 3. Warning Box

> **Warning**: Do not start with Microservices for early-stage startups! "Premature decomposition is the root of all microservice evil." Start with a modular monolith and split services only when domain boundaries stabilize and team scale demands it.`
  },
  {
    id: 'art-03',
    categoryId: 'cat-sys-design',
    subcategoryId: 'sub-sys-basics',
    sequenceNumber: 3,
    slug: 'scalability-vertical-horizontal',
    title: '03. Scalability: Vertical vs Horizontal Scaling',
    description: 'Understanding scale-up vs scale-out architectures, stateless application servers, and auto-scaling mechanics.',
    coverImage: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?q=80&w=1200&auto=format&fit=crop',
    readingTimeMinutes: 7,
    difficulty: 'Beginner',
    tags: ['Scalability', 'Infrastructure', 'Cloud'],
    author: 'Aditya Mahajan',
    createdAt: '2026-03-15',
    updatedAt: '2026-07-18',
    isPublished: true,
    viewsCount: 950,
    helpfulCount: 72,
    unhelpfulCount: 0,
    content: `# Scalability: Vertical vs Horizontal Scaling

Scalability describes a system's ability to handle growing amounts of work by adding resources to the platform.

---

## 1. Scale-Up (Vertical Scaling)

Vertical scaling means adding more power (CPU cores, RAM, NVMe storage) to an existing machine.

- **Example**: Upgrading an AWS EC2 instance from t3.medium (2 vCPU, 4GB RAM) to m6i.16xlarge (64 vCPU, 256GB RAM).

### Pros
- No code changes or architectural rework needed.
- Preserves single-node ACID guarantees for databases.

### Cons
- Hardware ceiling: Maximum capacity of a single physical motherboard.
- Extremely expensive at top tiers.
- High downtime during hardware upgrades.

---

## 2. Scale-Out (Horizontal Scaling)

Horizontal scaling means adding more machines into your pool of resources.

- **Example**: Scaling from 3 application server instances to 30 instances behind an Application Load Balancer.

~~~
                        [ Load Balancer ]
                               │
       ┌───────────────────────┼───────────────────────┐
       ▼                       ▼                       ▼
[ App Instance 1 ]     [ App Instance 2 ]     [ App Instance N ]
~~~

---

## 3. Golden Rule: Stateless Application Tier

To enable seamless horizontal scaling, app servers **must remain completely stateless**. Store user sessions, uploaded files, and state in centralized distributed stores (Redis, S3, PostgreSQL) rather than local memory or local disk!`
  },
  {
    id: 'art-04',
    categoryId: 'cat-sys-design',
    subcategoryId: 'sub-sys-basics',
    sequenceNumber: 4,
    slug: 'availability-reliability',
    title: '04. Availability, Reliability & SLA/SLO',
    description: 'Calculating high availability, downtime budgets, fault isolation, and defining Service Level Agreements.',
    coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format&fit=crop',
    readingTimeMinutes: 6,
    difficulty: 'Beginner',
    tags: ['Availability', 'SRE', 'Reliability'],
    author: 'Aditya Mahajan',
    createdAt: '2026-03-18',
    updatedAt: '2026-07-19',
    isPublished: true,
    viewsCount: 810,
    helpfulCount: 65,
    unhelpfulCount: 0,
    content: `# Availability, Reliability & SLA/SLO

Building resilient platforms requires defining clear metric targets for uptime, latency, and failure tolerance.

---

## 1. Understanding Nines of Availability

Availability is measured as the percentage of time a system remains operational over a period:

$$\\text{Availability} = \\frac{\\text{Uptime}}{\\text{Uptime} + \\text{Downtime}} \\times 100\\%$$

| Nines | Availability % | Allowed Downtime per Year |
| :--- | :--- | :--- |
| **3 Nines** | 99.9% | 8 hours, 45 minutes |
| **4 Nines** | 99.99% | 52 minutes, 35 seconds |
| **5 Nines** | 99.999% | 5 minutes, 15 seconds |

---

## 2. SLA vs SLO vs SLI

- **SLI (Service Level Indicator)**: The actual metric measured (e.g., HTTP 200 response rate = 99.95%).
- **SLO (Service Level Objective)**: The internal target set by engineering (e.g., Target 99.9% availability).
- **SLA (Service Level Agreement)**: The legal commitment to customers with financial penalties if breached.`
  },
  {
    id: 'art-05',
    categoryId: 'cat-sys-design',
    subcategoryId: 'sub-sys-basics',
    sequenceNumber: 5,
    slug: 'cap-theorem-pacelc',
    title: '05. CAP Theorem & PACELC Theorem',
    description: 'Theoretical trade-offs between Consistency, Availability, and Partition Tolerance in distributed data stores.',
    coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop',
    readingTimeMinutes: 12,
    difficulty: 'Beginner',
    tags: ['CAP Theorem', 'Distributed Systems', 'Databases'],
    author: 'Aditya Mahajan',
    createdAt: '2026-03-22',
    updatedAt: '2026-07-20',
    isPublished: true,
    viewsCount: 1650,
    helpfulCount: 140,
    unhelpfulCount: 3,
    content: `# CAP Theorem & PACELC Theorem

In a distributed network where network partitions (dropped or delayed messages) are inevitable, the CAP theorem dictates what trade-offs a database system must accept.

---

## 1. CAP Theorem Breakdown

CAP stands for:
- **C - Consistency**: Every read receives the most recent write or an error.
- **A - Availability**: Every non-failing node returns a non-error response (without guarantee that it contains the latest write).
- **P - Partition Tolerance**: The system continues to operate despite network messages being dropped or delayed between nodes.

> **Crucial Fact**: In any real-world network, **P (Partition Tolerance)** is non-negotiable because cables cut and hardware fails. Therefore, the true trade-off is choosing between **CP** (Consistency over Availability) or **AP** (Availability over Consistency) during a network partition!

---

## 2. Real Database Categorization

- **CP Systems**: HBase, MongoDB (with primary write), CockroachDB, Google Cloud Spanner. (If nodes lose connection, writes fail to prevent stale data).
- **AP Systems**: Apache Cassandra, Amazon DynamoDB, CouchDB. (Nodes accept local writes even during network splits, resolving conflicts later using Last-Write-Wins or Vector Clocks).

---

## 3. Beyond CAP: PACELC Theorem

PACELC extends CAP to address system behavior when the network is running normally:

- **If there is a Partition (P)**, choose between Availability (A) and Consistency (C).
- **Else (E)** when network is normal, choose between Latency (L) and Consistency (C).

*Example*: DynamoDB is **PA/EL** (Prefers Availability during partitions, and Latency during normal execution).`
  },
  {
    id: 'art-06',
    categoryId: 'cat-sys-design',
    subcategoryId: 'sub-sys-medium',
    sequenceNumber: 6,
    slug: 'load-balancing-algorithms',
    title: '06. Load Balancers & Routing Algorithms',
    description: 'L4 vs L7 load balancing mechanisms, Round Robin, Least Connections, and Consistent Hashing.',
    coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop',
    readingTimeMinutes: 11,
    difficulty: 'Intermediate',
    tags: ['Load Balancing', 'Networking', 'Nginx'],
    author: 'Aditya Mahajan',
    createdAt: '2026-04-01',
    updatedAt: '2026-07-21',
    isPublished: true,
    viewsCount: 1210,
    helpfulCount: 104,
    unhelpfulCount: 1,
    content: `# Load Balancers & Routing Algorithms

Load balancing distributes incoming network traffic across multiple servers to ensure maximum throughput and fault tolerance.

---

## 1. L4 vs L7 Load Balancing

### Layer 4 (Transport Layer - TCP/UDP)
- Operates on IP address and TCP port without inspecting HTTP payload.
- Extremely fast packet forwarding (e.g., AWS NLB, HAProxy TCP mode).

### Layer 7 (Application Layer - HTTP/HTTPS)
- Inspects HTTP headers, cookies, URL paths, and query parameters.
- Enables smart routing (e.g., route /api/payments to Payment Cluster, /api/images to Static Cluster).
- Examples: Nginx, AWS ALB, Envoy, Traefik.

---

## 2. Common Routing Algorithms

1. **Round Robin**: Distributes requests sequentially across servers.
2. **Weighted Round Robin**: Assigns capacity weights based on server hardware.
3. **Least Connections**: Sends traffic to the node with the fewest active TCP connections.
4. **Consistent Hashing**: Hashes request keys (e.g. user_id) onto a virtual ring. Minimizes key remapping when adding or removing backend nodes!`
  },
  {
    id: 'art-07',
    categoryId: 'cat-sys-design',
    subcategoryId: 'sub-sys-medium',
    sequenceNumber: 7,
    slug: 'caching-strategies-redis',
    title: '07. Caching Strategies & Redis Architecture',
    description: 'Cache-aside, Write-through, Write-back patterns, Redis eviction strategies, and preventing Cache Stampede.',
    coverImage: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?q=80&w=1200&auto=format&fit=crop',
    readingTimeMinutes: 14,
    difficulty: 'Intermediate',
    tags: ['Redis', 'Caching', 'Performance'],
    author: 'Aditya Mahajan',
    createdAt: '2026-04-10',
    updatedAt: '2026-07-21',
    isPublished: true,
    viewsCount: 1380,
    helpfulCount: 119,
    unhelpfulCount: 2,
    content: `# Caching Strategies & Redis Architecture

Caching stores frequently accessed data in high-speed RAM to dramatically lower database read pressure and response latency.

---

## 1. Core Caching Patterns

### 1. Cache-Aside (Lazy Loading)
1. App checks Cache.
2. If Hit: Return data.
3. If Miss: Query DB, populate Cache, then return data.

~~~typescript
async function getUserProfile(userId: string): Promise<UserProfile> {
  const cacheKey = "user:" + userId;
  const cached = await redis.get(cacheKey);
  
  if (cached) {
    return JSON.parse(cached);
  }
  
  const user = await db.users.findById(userId);
  if (user) {
    await redis.setex(cacheKey, 3600, JSON.stringify(user));
  }
  return user;
}
~~~

### 2. Write-Through Cache
App writes data to Cache, and Cache synchronously writes to DB before acknowledging write completion.

---

## 2. Cache Invalidation Pitfalls

- **Cache Penetration**: Querying for keys that don't exist in DB or Cache. *Fix*: Store null values or use Bloom Filters.
- **Cache Avalanche**: Many keys expiring at the exact same second. *Fix*: Add random jitter to TTLs (TTL = base + rand(0..300)).
- **Cache Stampede (Thundering Herd)**: High concurrency cache miss causing thousands of workers to hit DB simultaneously. *Fix*: Mutex lock or probabilistic early expiration.`
  },
  {
    id: 'art-08',
    categoryId: 'cat-sys-design',
    subcategoryId: 'sub-sys-medium',
    sequenceNumber: 8,
    slug: 'database-sharding-replication',
    title: '08. Database Sharding & Replication',
    description: 'Horizontal database partitioning, Primary-Replica replication, Sharding keys, and cross-shard query challenges.',
    coverImage: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?q=80&w=1200&auto=format&fit=crop',
    readingTimeMinutes: 15,
    difficulty: 'Intermediate',
    tags: ['Database', 'Sharding', 'PostgreSQL'],
    author: 'Aditya Mahajan',
    createdAt: '2026-04-20',
    updatedAt: '2026-07-21',
    isPublished: true,
    viewsCount: 1120,
    helpfulCount: 95,
    unhelpfulCount: 1,
    content: `# Database Sharding & Replication

When a single database instance runs out of storage capacity or IOPS throughput, sharding splits data horizontally across multiple independent nodes.

---

## 1. Database Replication vs Sharding

- **Replication**: Copying the full database to replica nodes for high availability and read scaling.
- **Sharding**: Splitting rows based on a **Shard Key** (e.g. hash(user_id) % N). Each shard holds a subset of total data.

---

## 2. Choosing a Shard Key

Selecting the shard key is the single most critical decision in distributed databases:
- Good Shard Key (user_id for social network): Even data distribution across nodes.
- Bad Shard Key (created_at timestamp): Causes write hotspotting on the newest shard node!`
  },
  {
    id: 'art-09',
    categoryId: 'cat-sys-design',
    subcategoryId: 'sub-sys-hard',
    sequenceNumber: 9,
    slug: 'distributed-transactions-saga',
    title: '09. Distributed Transactions & Saga Pattern',
    description: 'Solving multi-service transaction consistency using Orchestration and Choreography Sagas, Outbox pattern, and Idempotency.',
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop',
    readingTimeMinutes: 18,
    difficulty: 'Advanced',
    tags: ['Saga Pattern', 'Distributed Systems', 'Microservices'],
    author: 'Aditya Mahajan',
    createdAt: '2026-05-05',
    updatedAt: '2026-07-21',
    isPublished: true,
    viewsCount: 1540,
    helpfulCount: 135,
    unhelpfulCount: 2,
    content: `# Distributed Transactions & Saga Pattern

In a microservices architecture where each service owns its private database, traditional 2-Phase Commit (2PC) locks cause intolerable latency and availability coupling. The **Saga Pattern** provides eventual consistency through a sequence of local transactions and compensating transactions.

---

## 1. Saga Architecture Styles

### 1. Choreography Saga
Services publish domain events (e.g. OrderCreated) to an event broker like Kafka. Other services listen and execute local transactions asynchronously.

### 2. Orchestration Saga
A dedicated Saga Orchestrator service manages state transitions and commands participating services step-by-step.

~~~
                 [ Order Saga Orchestrator ]
                  │            │           │
      1. Create   │            │           │ 3. Deduct
      Pending     ▼            │           ▼ Inventory
         [ Order Service ]     │    [ Inventory Service ]
                               │ 2. Charge
                               ▼ Card
                      [ Payment Service ]
~~~

---

## 2. Compensating Transactions

If step 3 fails (e.g. Inventory Out of Stock), the Orchestrator emits compensating actions in reverse order:
- Cancel Payment (RefundPayment)
- Update Order status (MarkOrderFailed)`
  },
  {
    id: 'art-10',
    categoryId: 'cat-sys-design',
    subcategoryId: 'sub-sys-hard',
    sequenceNumber: 10,
    slug: 'rate-limiting-algorithms',
    title: '10. Rate Limiting & Throttling Architecture',
    description: 'Designing distributed rate limiters using Token Bucket, Leaky Bucket, Sliding Window Counter, and Redis Lua scripts.',
    coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop',
    readingTimeMinutes: 13,
    difficulty: 'Advanced',
    tags: ['Rate Limiting', 'Redis', 'Security'],
    author: 'Aditya Mahajan',
    createdAt: '2026-05-18',
    updatedAt: '2026-07-21',
    isPublished: true,
    viewsCount: 1410,
    helpfulCount: 122,
    unhelpfulCount: 1,
    content: `# Rate Limiting & Throttling Architecture

Rate limiting protects public APIs from denial-of-service (DoS) attacks, brute force attempts, and resource starvation.

---

## 1. Rate Limiting Algorithms

1. **Token Bucket**: Tokens refill at a constant rate. Burst requests allowed up to bucket capacity.
2. **Leaky Bucket**: Requests queue in a fixed-size FIFO buffer and process at a smooth constant rate.
3. **Sliding Window Counter**: Hybrid algorithm offering low memory overhead and smooth boundary handling.

---

## 2. Distributed Redis Lua Script

To prevent race conditions across app servers, rate limiting counters must execute atomically in Redis:

~~~lua
local key = KEYS[1]
local limit = tonumber(ARGV[1])
local current = tonumber(redis.call('get', key) or "0")

if current + 1 > limit then
    return 0
else
    redis.call("INCRBY", key, 1)
    if current == 0 then
        redis.call("EXPIRE", key, 60)
    end
    return 1
end
~~~`
  }
];

export const initialPortfolioData: PortfolioData = {
  metrics: [
    { value: '10+', label: 'System Notes' },
    { value: '250K', label: 'Peak QPS Architected' },
    { value: '15+', label: 'Open Source Repos' },
    { value: '99.99%', label: 'SLA Target Uptime' }
  ],
  profile: {
    name: 'Aditya Mahajan',
    title: 'Senior Full Stack & AI Systems Engineer',
    location: 'San Francisco, CA / Remote',
    bio: 'Passionate about building scalable distributed systems, high-throughput backend services, and generative AI agentic platforms.',
    summary: 'With 6+ years of software engineering experience, I specialize in designing microservice architectures, high-concurrency cloud infrastructure, and modern AI pipelines. I am a dedicated lifelong learner and technical author sharing deep-dive study content.',
    journey: 'Started as a Java & Backend developer working on high-volume payment processing engines. Evolved into full-stack architecture, leading cloud transformations with Spring Boot, Node.js, Next.js, Angular, and Kubernetes, and now building cutting-edge RAG & Agentic workflows.',
    careerGoals: 'To architect resilient autonomous software platforms that serve millions of daily users, while democratizing complex system design knowledge through structured open-source education.',
    resumeUrl: '#',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop',
    social: {
      github: 'https://github.com',
      linkedin: 'https://linkedin.com',
      twitter: 'https://x.com',
      email: 'adityamahajan750@gmail.com'
    }
  },
  skillCategories: [
    {
      name: 'Languages',
      skills: [
        { name: 'TypeScript / JavaScript', level: 95, icon: 'code', experience: '6 yrs' },
        { name: 'Java', level: 92, icon: 'coffee', experience: '6 yrs' },
        { name: 'Python', level: 88, icon: 'terminal', experience: '4 yrs' },
        { name: 'SQL', level: 90, icon: 'storage', experience: '6 yrs' }
      ]
    },
    {
      name: 'Backend Frameworks',
      skills: [
        { name: 'Spring Boot', level: 92, icon: 'settings_suggest', experience: '5 yrs' },
        { name: 'Node.js / Express', level: 94, icon: 'dns', experience: '6 yrs' },
        { name: 'Microservices Architecture', level: 90, icon: 'hub', experience: '5 yrs' },
        { name: 'gRPC & REST APIs', level: 92, icon: 'api', experience: '5 yrs' }
      ]
    },
    {
      name: 'Frontend Technologies',
      skills: [
        { name: 'Angular', level: 90, icon: 'web', experience: '5 yrs' },
        { name: 'React / Next.js', level: 92, icon: 'widgets', experience: '5 yrs' },
        { name: 'Tailwind CSS', level: 96, icon: 'palette', experience: '4 yrs' },
        { name: 'RxJS & Signals State', level: 90, icon: 'alt_route', experience: '4 yrs' }
      ]
    },
    {
      name: 'Databases & Caching',
      skills: [
        { name: 'PostgreSQL', level: 92, icon: 'storage', experience: '6 yrs' },
        { name: 'Redis', level: 90, icon: 'memory', experience: '5 yrs' },
        { name: 'MongoDB', level: 86, icon: 'dataset', experience: '4 yrs' },
        { name: 'Vector DBs (Pinecone, Qdrant)', level: 85, icon: 'hub', experience: '2 yrs' }
      ]
    },
    {
      name: 'DevOps & Cloud',
      skills: [
        { name: 'Docker', level: 94, icon: 'view_in_ar', experience: '5 yrs' },
        { name: 'Kubernetes', level: 85, icon: 'cloud_queue', experience: '3 yrs' },
        { name: 'AWS (EC2, S3, RDS, Lambda)', level: 88, icon: 'cloud', experience: '4 yrs' },
        { name: 'CI/CD Pipelines (GitHub Actions)', level: 90, icon: 'sync', experience: '5 yrs' }
      ]
    },
    {
      name: 'AI & Machine Learning',
      skills: [
        { name: 'Gemini / OpenAI APIs', level: 92, icon: 'smart_toy', experience: '3 yrs' },
        { name: 'LangChain & LlamaIndex', level: 88, icon: 'link', experience: '2 yrs' },
        { name: 'RAG Pipelines & Embeddings', level: 90, icon: 'find_in_page', experience: '2 yrs' },
        { name: 'AI Agents & MCP', level: 86, icon: 'psychology', experience: '1 yr' }
      ]
    }
  ],
  experiences: [
    {
      id: 'exp-1',
      company: 'Apex Cloud Systems',
      role: 'Staff Software Architect',
      duration: '2024 - Present',
      location: 'San Francisco, CA',
      responsibilities: [
        'Architected high-throughput microservices handling 250,000 requests/sec with 99.99% availability on Kubernetes.',
        'Pioneered internal RAG platform with Gemini and Vector Databases for automated developer documentation search.',
        'Reduced cloud database infrastructure costs by 35% through Redis caching and PostgreSQL query optimization.'
      ],
      technologies: ['Java', 'Spring Boot', 'TypeScript', 'Angular', 'PostgreSQL', 'Redis', 'Kubernetes', 'Gemini API']
    },
    {
      id: 'exp-2',
      company: 'FinTech Pulse',
      role: 'Senior Full Stack Engineer',
      duration: '2021 - 2024',
      location: 'New York, NY (Remote)',
      responsibilities: [
        'Built real-time transaction monitoring dashboards serving 100K+ concurrent financial traders.',
        'Led team of 6 engineers migrating legacy monolith into decoupled microservices with Kafka event streaming.',
        'Integrated automated OAuth2 security layer and RBAC permission models across all web portals.'
      ],
      technologies: ['Node.js', 'Express', 'React', 'Angular', 'Tailwind CSS', 'Kafka', 'Docker', 'AWS']
    },
    {
      id: 'exp-3',
      company: 'ByteCraft Solutions',
      role: 'Software Engineer',
      duration: '2019 - 2021',
      location: 'Austin, TX',
      responsibilities: [
        'Developed RESTful web services for customer analytics and inventory tracking.',
        'Implemented end-to-end unit and integration test coverage raising codebase health to 92%.',
        'Optimized frontend bundle sizes and page load metrics improving Lighthouse score from 68 to 98.'
      ],
      technologies: ['Java', 'Spring Boot', 'JavaScript', 'MySQL', 'Jenkins', 'Git']
    }
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'NexLearn - Sequential Tech Study Platform',
      description: 'A Notion/Medium-inspired learning platform with hierarchical categories, sequential navigation, progress tracking, and AI study assistant.',
      category: 'Full Stack',
      isAiProject: true,
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1000&auto=format&fit=crop',
      technologies: ['Angular 21', 'Express', 'Tailwind CSS', 'Gemini AI', 'TypeScript'],
      githubUrl: 'https://github.com',
      liveUrl: '#',
      architectureDetails: 'Express backend with Angular zoneless SSR, full-text client/server search, Gemini API powered summarizer, and automated quiz generation.'
    },
    {
      id: 'proj-2',
      title: 'CogniAgent - Multi-Agent RAG Orchestrator',
      description: 'Autonomous multi-agent system that ingests GitHub repositories, indexes code vectors, and answers architecture questions with exact file citations.',
      category: 'AI & Agents',
      isAiProject: true,
      image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop',
      technologies: ['Python', 'Gemini API', 'Vector DB', 'FastAPI', 'React'],
      githubUrl: 'https://github.com',
      liveUrl: '#',
      architectureDetails: 'Vector search using cosine similarity, graph-based agent orchestration, and real-time streaming response UI.'
    },
    {
      id: 'proj-3',
      title: 'KubePulse - High Concurrency Infrastructure Monitor',
      description: 'Real-time Kubernetes cluster health dashboard with WebSocket metric streaming, anomaly alerts, and automated pod recovery actions.',
      category: 'Infrastructure',
      isAiProject: false,
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=1000&auto=format&fit=crop',
      technologies: ['Go', 'Kubernetes', 'Angular', 'WebSockets', 'Prometheus'],
      githubUrl: 'https://github.com',
      liveUrl: '#',
      architectureDetails: 'Go backend listening to Kubernetes Event Streams, caching metrics in Redis, pushing updates via WebSocket to Angular RxJS dashboard.'
    },
    {
      id: 'proj-4',
      title: 'SagaFlow - Distributed Transaction Visualizer',
      description: 'Interactive educational simulator for testing Orchestrated and Choreographed Saga compensating transactions during network failures.',
      category: 'Full Stack',
      isAiProject: false,
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000&auto=format&fit=crop',
      technologies: ['Spring Boot', 'TypeScript', 'Angular', 'D3.js', 'PostgreSQL'],
      githubUrl: 'https://github.com',
      liveUrl: '#',
      architectureDetails: 'State machine execution engine simulating 2PC and Saga rollbacks with step-by-step step execution logs.'
    }
  ]
};
