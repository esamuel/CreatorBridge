# Implementation Plan: Content Management & Viewing System

## Goal
Build a complete system for viewing, testing, and managing the 14-day launch content sequences generated for products like "Hunger Crushing Meals: The Science & Sass Blueprint."

---

## Phase 1: Database Integration (Priority: CRITICAL)

### Task 1.1: Save Generated Content to Database
**File:** `src/app/api/marketing-engine/content/generate/route.ts`

**Current Issue:** Content is generated but not saved to database

**Implementation:**
```typescript
// After AI generates content sequence
export async function POST(request: Request) {
  try {
    const { productId, influencerId, sequenceType, durationDays } = await request.json();
    
    // 1. Generate content using AI
    const generatedContent = await aiContentGenerator.generateContentSequence({
      productId,
      influencerId,
      sequenceType,
      durationDays
    });
    
    // 2. Save to database
    const { data: contentSequence, error } = await supabase
      .from('content_sequences')
      .insert({
        product_id: productId,
        influencer_id: influencerId,
        sequence_type: sequenceType,
        duration_days: durationDays,
        content_items: generatedContent.content_items,
        strategy_overview: generatedContent.strategy_overview,
        predicted_reach_min: generatedContent.predicted_reach_min,
        predicted_reach_max: generatedContent.predicted_reach_max,
        predicted_engagement_rate: generatedContent.predicted_engagement_rate,
        predicted_conversion_rate: generatedContent.predicted_conversion_rate,
        status: 'draft'
      })
      .select()
      .single();
    
    if (error) throw error;
    
    return NextResponse.json({
      success: true,
      contentSequence
    });
    
  } catch (error) {
    console.error('Error generating content:', error);
    return NextResponse.json(
      { error: 'Failed to generate content' },
      { status: 500 }
    );
  }
}
```

**Testing:**
- Generate content for a product
- Check Supabase dashboard → `content_sequences` table
- Verify all fields are populated correctly

---

### Task 1.2: Load Content Sequences from Database
**File:** `src/app/api/marketing-engine/content/sequences/route.ts` (NEW)

**Purpose:** API endpoint to fetch content sequences

**Implementation:**
```typescript
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get('productId');
  const influencerId = searchParams.get('influencerId');
  const status = searchParams.get('status');
  
  const supabase = createClient();
  
  let query = supabase
    .from('content_sequences')
    .select(`
      *,
      creator_products (
        id,
        product_name,
        product_type,
        product_outline
      ),
      influencers (
        id,
        full_name,
        profile_picture_url,
        platform
      )
    `)
    .order('created_at', { ascending: false });
  
  if (productId) {
    query = query.eq('product_id', productId);
  }
  
  if (influencerId) {
    query = query.eq('influencer_id', influencerId);
  }
  
  if (status) {
    query = query.eq('status', status);
  }
  
  const { data, error } = await query;
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json({ sequences: data });
}
```

---

### Task 1.3: Get Single Content Sequence
**File:** `src/app/api/marketing-engine/content/sequences/[id]/route.ts` (NEW)

**Implementation:**
```typescript
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from('content_sequences')
    .select(`
      *,
      creator_products (
        id,
        product_name,
        product_type,
        product_outline,
        product_description
      ),
      influencers (
        id,
        full_name,
        profile_picture_url,
        platform,
        voice_profile
      )
    `)
    .eq('id', params.id)
    .single();
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json({ sequence: data });
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const updates = await request.json();
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from('content_sequences')
    .update(updates)
    .eq('id', params.id)
    .select()
    .single();
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json({ sequence: data });
}
```

---

## Phase 2: Content Calendar View (Priority: HIGH)

### Task 2.1: Update Calendar Page to Load Real Data
**File:** `src/app/app/marketing-engine/content/calendar/page.tsx`

**Current Issue:** Shows mock data only

**Implementation:**
```typescript
'use client';

import { useEffect, useState } from 'react';
import { ContentSequence, ContentItem } from '@/lib/marketing-engine/types';
import { Loader2 } from 'lucide-react';

export default function LaunchCalendarPage() {
  const [sequences, setSequences] = useState<ContentSequence[]>([]);
  const [selectedSequence, setSelectedSequence] = useState<ContentSequence | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadSequences();
  }, []);
  
  async function loadSequences() {
    try {
      const response = await fetch('/api/marketing-engine/content/sequences');
      const { sequences } = await response.json();
      setSequences(sequences);
      if (sequences.length > 0) {
        setSelectedSequence(sequences[0]);
      }
    } catch (error) {
      console.error('Error loading sequences:', error);
    } finally {
      setLoading(false);
    }
  }
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }
  
  if (sequences.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-4">No Content Sequences Yet</h2>
        <p className="text-zinc-600 mb-6">
          Generate your first 14-day launch sequence to get started
        </p>
        <Link 
          href="/app/marketing-engine/content/new"
          className="btn btn-primary"
        >
          Generate Content
        </Link>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Sequence Selector */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Select Content Sequence
        </label>
        <select
          value={selectedSequence?.id || ''}
          onChange={(e) => {
            const seq = sequences.find(s => s.id === e.target.value);
            setSelectedSequence(seq || null);
          }}
          className="w-full px-4 py-2 border rounded-lg"
        >
          {sequences.map(seq => (
            <option key={seq.id} value={seq.id}>
              {seq.creator_products?.product_name} - {seq.sequence_type}
            </option>
          ))}
        </select>
      </div>
      
      {/* Content Calendar */}
      {selectedSequence && (
        <ContentCarousel sequence={selectedSequence} />
      )}
    </div>
  );
}
```

---

### Task 2.2: Create Content Carousel Component
**File:** `src/components/marketing-engine/content-carousel.tsx` (NEW)

**Purpose:** Horizontal scrollable carousel showing all 14 days

**Implementation:**
```typescript
'use client';

import { useState } from 'react';
import { ContentSequence, ContentItem } from '@/lib/marketing-engine/types';
import { ChevronLeft, ChevronRight, Instagram, Edit, Eye } from 'lucide-react';
import ContentDetailModal from './content-detail-modal';

interface ContentCarouselProps {
  sequence: ContentSequence;
}

export default function ContentCarousel({ sequence }: ContentCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedDay, setSelectedDay] = useState<ContentItem | null>(null);
  
  const contentItems = sequence.content_items as ContentItem[];
  const itemsPerView = 5;
  
  const nextSlide = () => {
    setCurrentIndex((prev) => 
      Math.min(prev + 1, contentItems.length - itemsPerView)
    );
  };
  
  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };
  
  const visibleItems = contentItems.slice(
    currentIndex, 
    currentIndex + itemsPerView
  );
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold mb-2">14-Day Launch Calendar</h2>
        <p className="text-zinc-600">
          {sequence.creator_products?.product_name}
        </p>
      </div>
      
      {/* Carousel */}
      <div className="relative">
        {/* Navigation Buttons */}
        <button
          onClick={prevSlide}
          disabled={currentIndex === 0}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 
                     bg-white dark:bg-zinc-800 rounded-full p-3 shadow-lg
                     disabled:opacity-50 disabled:cursor-not-allowed
                     hover:bg-zinc-100 dark:hover:bg-zinc-700 transition"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        
        <button
          onClick={nextSlide}
          disabled={currentIndex >= contentItems.length - itemsPerView}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10
                     bg-white dark:bg-zinc-800 rounded-full p-3 shadow-lg
                     disabled:opacity-50 disabled:cursor-not-allowed
                     hover:bg-zinc-100 dark:hover:bg-zinc-700 transition"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
        
        {/* Cards Container */}
        <div className="overflow-hidden px-12">
          <div 
            className="flex gap-4 transition-transform duration-300"
            style={{ 
              transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)` 
            }}
          >
            {contentItems.map((item, index) => (
              <DayCard
                key={index}
                item={item}
                dayNumber={index + 1}
                onClick={() => setSelectedDay(item)}
              />
            ))}
          </div>
        </div>
        
        {/* Progress Dots */}
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: contentItems.length }).map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(Math.max(0, index - 2))}
              className={`w-2 h-2 rounded-full transition-all ${
                index >= currentIndex && index < currentIndex + itemsPerView
                  ? 'bg-purple-600 w-8'
                  : 'bg-zinc-300 dark:bg-zinc-600'
              }`}
            />
          ))}
        </div>
      </div>
      
      {/* Detail Modal */}
      {selectedDay && (
        <ContentDetailModal
          item={selectedDay}
          sequence={sequence}
          onClose={() => setSelectedDay(null)}
        />
      )}
    </div>
  );
}

// Day Card Component
interface DayCardProps {
  item: ContentItem;
  dayNumber: number;
  onClick: () => void;
}

function DayCard({ item, dayNumber, onClick }: DayCardProps) {
  const gradients = [
    'from-pink-500 to-purple-600',
    'from-blue-500 to-blue-600',
    'from-orange-500 to-orange-600',
    'from-green-500 to-emerald-600',
    'from-purple-500 to-purple-600',
  ];
  
  const gradient = gradients[dayNumber % gradients.length];
  
  return (
    <div 
      className="flex-shrink-0 w-64 group cursor-pointer"
      onClick={onClick}
    >
      <div className={`
        relative h-80 rounded-2xl p-6
        bg-gradient-to-br ${gradient}
        border-2 border-purple-500/30
        shadow-lg hover:shadow-2xl hover:shadow-purple-500/50
        transition-all duration-300
        group-hover:scale-105
      `}>
        {/* Day Number */}
        <div className="text-white/80 text-sm font-semibold mb-2">
          Day {dayNumber}
        </div>
        
        {/* Platform Icon */}
        <div className="absolute top-6 right-6">
          <Instagram className="w-6 h-6 text-white/80" />
        </div>
        
        {/* Content Preview */}
        <div className="mt-4 space-y-3">
          <h3 className="text-white font-bold text-lg line-clamp-3">
            {item.title}
          </h3>
          <p className="text-white/90 text-sm line-clamp-4">
            {item.caption}
          </p>
        </div>
        
        {/* Time Badge */}
        <div className="absolute bottom-20 left-6 right-6">
          <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 text-white text-sm font-medium text-center">
            {item.best_posting_time}
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="absolute bottom-6 left-6 right-6 flex gap-2">
          <button className="flex-1 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-lg px-3 py-2 text-white text-sm font-medium transition flex items-center justify-center gap-1">
            <Edit className="w-4 h-4" />
            Edit
          </button>
          <button className="flex-1 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-lg px-3 py-2 text-white text-sm font-medium transition flex items-center justify-center gap-1">
            <Eye className="w-4 h-4" />
            Preview
          </button>
        </div>
      </div>
    </div>
  );
}
```

---

### Task 2.3: Create Content Detail Modal
**File:** `src/components/marketing-engine/content-detail-modal.tsx` (NEW)

**Purpose:** Show full content details when clicking a day

**Implementation:**
```typescript
'use client';

import { ContentItem, ContentSequence } from '@/lib/marketing-engine/types';
import { X, Instagram, Clock, Target, Sparkles } from 'lucide-react';
import InstagramPreview from './instagram-preview';

interface ContentDetailModalProps {
  item: ContentItem;
  sequence: ContentSequence;
  onClose: () => void;
}

export default function ContentDetailModal({ 
  item, 
  sequence, 
  onClose 
}: ContentDetailModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h2 className="text-2xl font-bold">Day {item.day} Content</h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              {sequence.creator_products?.product_name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        
        {/* Content */}
        <div className="grid grid-cols-2 gap-6 p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Left: Preview */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Instagram className="w-5 h-5" />
              Instagram Story Preview
            </h3>
            <InstagramPreview item={item} />
          </div>
          
          {/* Right: Details */}
          <div className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                Title / Hook
              </label>
              <p className="text-lg font-semibold">{item.title}</p>
            </div>
            
            {/* Caption */}
            <div>
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                Caption
              </label>
              <p className="text-zinc-900 dark:text-zinc-100 leading-relaxed">
                {item.caption}
              </p>
            </div>
            
            {/* Hashtags */}
            <div>
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                Hashtags
              </label>
              <div className="flex flex-wrap gap-2">
                {item.hashtags?.map((tag, i) => (
                  <span 
                    key={i}
                    className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            
            {/* CTA */}
            <div>
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2 flex items-center gap-2">
                <Target className="w-4 h-4" />
                Call to Action
              </label>
              <p className="text-zinc-900 dark:text-zinc-100 font-medium">
                {item.call_to_action}
              </p>
            </div>
            
            {/* Interactive Elements */}
            {item.interactive_elements && item.interactive_elements.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                  Interactive Elements
                </label>
                <div className="flex flex-wrap gap-2">
                  {item.interactive_elements.map((element, i) => (
                    <span 
                      key={i}
                      className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-3 py-1 rounded-full text-sm capitalize"
                    >
                      {element}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {/* Posting Time */}
            <div>
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Best Posting Time
              </label>
              <p className="text-zinc-900 dark:text-zinc-100 font-medium">
                {item.best_posting_time}
              </p>
            </div>
            
            {/* Strategy Note */}
            <div>
              <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Strategy
              </label>
              <p className="text-zinc-900 dark:text-zinc-100 italic">
                {item.strategy_note}
              </p>
            </div>
          </div>
        </div>
        
        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-zinc-200 dark:border-zinc-800">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            Close
          </button>
          <button className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition">
            Edit Content
          </button>
          <button className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition">
            Refine with AI
          </button>
        </div>
      </div>
    </div>
  );
}
```

---

### Task 2.4: Create Instagram Preview Component
**File:** `src/components/marketing-engine/instagram-preview.tsx` (NEW)

**Purpose:** Show realistic Instagram story mockup

**Implementation:**
```typescript
'use client';

import { ContentItem } from '@/lib/marketing-engine/types';
import { Instagram } from 'lucide-react';

interface InstagramPreviewProps {
  item: ContentItem;
}

export default function InstagramPreview({ item }: InstagramPreviewProps) {
  return (
    <div className="relative mx-auto" style={{ width: '375px', height: '667px' }}>
      {/* iPhone Frame */}
      <div className="absolute inset-0 bg-black rounded-[3rem] shadow-2xl p-3">
        {/* Screen */}
        <div className="relative w-full h-full bg-gradient-to-br from-pink-400 via-purple-400 to-purple-600 rounded-[2.5rem] overflow-hidden">
          {/* Instagram Header */}
          <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between text-white z-10">
            <div className="flex items-center gap-2">
              <Instagram className="w-6 h-6" />
              <span className="font-semibold">Your Story</span>
            </div>
            <button className="text-white">⋯</button>
          </div>
          
          {/* Main Content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
            {/* Title */}
            <h1 className="text-white text-3xl font-bold mb-8 leading-tight">
              {item.title}
            </h1>
            
            {/* Interactive Element (if poll/question) */}
            {item.interactive_elements?.includes('poll') && (
              <div className="bg-white rounded-2xl p-6 w-full max-w-xs shadow-lg">
                <p className="text-zinc-900 font-semibold mb-4">
                  {item.call_to_action}
                </p>
                <div className="space-y-2">
                  <button className="w-full bg-green-500 text-white font-bold py-3 rounded-xl hover:bg-green-600 transition">
                    YES
                  </button>
                  <button className="w-full bg-orange-500 text-white font-bold py-3 rounded-xl hover:bg-orange-600 transition">
                    CURIOUS
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* Caption at Bottom */}
          <div className="absolute bottom-20 left-0 right-0 p-6 text-white text-sm">
            <p className="mb-2">{item.caption}</p>
            <p className="text-blue-300">
              {item.hashtags?.join(' ')}
            </p>
          </div>
          
          {/* Instagram Footer */}
          <div className="absolute bottom-0 left-0 right-0 p-4 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <span className="text-sm">👁️ 126</span>
            </div>
            <div className="flex items-center gap-4">
              <button>💬</button>
              <button>❤️</button>
              <button>📤</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

## Phase 3: Product Detail Page (Priority: MEDIUM)

### Task 3.1: Create Product Detail Page
**File:** `src/app/app/marketing-engine/products/[id]/page.tsx` (NEW)

**Purpose:** View product details and all associated content sequences

**Implementation:**
```typescript
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, Calendar, Plus } from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const [product, setProduct] = useState(null);
  const [sequences, setSequences] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadProductData();
  }, [params.id]);
  
  async function loadProductData() {
    try {
      // Load product
      const productRes = await fetch(`/api/marketing-engine/products/${params.id}`);
      const { product } = await productRes.json();
      setProduct(product);
      
      // Load content sequences for this product
      const sequencesRes = await fetch(
        `/api/marketing-engine/content/sequences?productId=${params.id}`
      );
      const { sequences } = await sequencesRes.json();
      setSequences(sequences);
    } catch (error) {
      console.error('Error loading product:', error);
    } finally {
      setLoading(false);
    }
  }
  
  if (loading) return <div>Loading...</div>;
  if (!product) return <div>Product not found</div>;
  
  return (
    <div className="space-y-8">
      {/* Product Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">{product.product_name}</h1>
        <p className="text-zinc-600">{product.product_description}</p>
      </div>
      
      {/* Product Outline */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border">
        <h2 className="text-2xl font-semibold mb-4">Product Structure</h2>
        {/* Render modules, videos, deliverables */}
      </div>
      
      {/* Content Sequences */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold">Launch Content</h2>
          <Link
            href={`/app/marketing-engine/content/new?productId=${product.id}`}
            className="btn btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Generate New Sequence
          </Link>
        </div>
        
        {sequences.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed rounded-2xl">
            <Sparkles className="w-12 h-12 mx-auto mb-4 text-zinc-400" />
            <p className="text-zinc-600 mb-4">
              No content sequences yet
            </p>
            <Link
              href={`/app/marketing-engine/content/new?productId=${product.id}`}
              className="btn btn-primary"
            >
              Generate 14-Day Launch
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {sequences.map(seq => (
              <Link
                key={seq.id}
                href={`/app/marketing-engine/content/calendar?sequenceId=${seq.id}`}
                className="block p-6 bg-white dark:bg-zinc-900 rounded-2xl border hover:border-purple-500 transition"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">
                      {seq.sequence_type} - {seq.duration_days} days
                    </h3>
                    <p className="text-sm text-zinc-600">
                      Created {new Date(seq.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Calendar className="w-6 h-6 text-purple-600" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## Testing Checklist

### Database Integration
- [ ] Generate content and verify it saves to `content_sequences` table
- [ ] Load sequences from database in calendar view
- [ ] Update sequence status (draft → scheduled → active)
- [ ] Delete sequence from database

### UI Components
- [ ] Carousel shows all 14 days correctly
- [ ] Navigation arrows work properly
- [ ] Progress dots indicate current position
- [ ] Day cards display content preview
- [ ] Click day card opens detail modal

### Detail Modal
- [ ] Shows full content details
- [ ] Instagram preview renders correctly
- [ ] All fields display properly (title, caption, hashtags, CTA, etc.)
- [ ] Edit and Refine buttons are functional
- [ ] Close button works

### Product Detail Page
- [ ] Shows product information
- [ ] Lists all content sequences for product
- [ ] "Generate New Sequence" button works
- [ ] Links to calendar view work

---

## Next Steps After Implementation

1. **Content Editing**
   - Implement inline editing for individual days
   - Add AI refinement with feedback

2. **Scheduling**
   - Calendar integration (Google Calendar, etc.)
   - Auto-post to Instagram (requires API integration)

3. **Performance Tracking**
   - Track actual vs. predicted metrics
   - A/B testing different content variations

4. **Collaboration**
   - Comments on individual days
   - Approval workflow
   - Version history

---

## Estimated Timeline

- **Phase 1 (Database):** 2-3 days
- **Phase 2 (Calendar View):** 3-4 days
- **Phase 3 (Product Detail):** 2 days

**Total:** ~1.5 weeks for full implementation
