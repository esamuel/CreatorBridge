'use client';

import { useState } from 'react';
import { ContentSequence, ContentItem } from '@/lib/marketing-engine/types';
import { ChevronLeft, ChevronRight, Instagram, Edit, Eye, Clock } from 'lucide-react';

interface ContentCarouselProps {
    sequence: ContentSequence;
    onDayClick?: (item: ContentItem, dayNumber: number) => void;
}

export default function ContentCarousel({ sequence, onDayClick }: ContentCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0);

    const contentItems = sequence.content_items || [];
    const itemsPerView = 5;

    const nextSlide = () => {
        setCurrentIndex((prev) =>
            Math.min(prev + 1, contentItems.length - itemsPerView)
        );
    };

    const prevSlide = () => {
        setCurrentIndex((prev) => Math.max(prev - 1, 0));
    };

    const canGoPrev = currentIndex > 0;
    const canGoNext = currentIndex < contentItems.length - itemsPerView;

    if (contentItems.length === 0) {
        return (
            <div className="text-center py-12 border-2 border-dashed rounded-2xl">
                <p className="text-zinc-600 dark:text-zinc-400">
                    No content items in this sequence
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-bold mb-2">14-Day Launch Calendar</h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                    {sequence.sequence_type.charAt(0).toUpperCase() + sequence.sequence_type.slice(1)} Sequence
                </p>
            </div>

            {/* Carousel */}
            <div className="relative">
                {/* Navigation Buttons */}
                {canGoPrev && (
                    <button
                        onClick={prevSlide}
                        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 
                       bg-white dark:bg-zinc-800 rounded-full p-3 shadow-lg
                       hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-all
                       hover:scale-110"
                        aria-label="Previous days"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                )}

                {canGoNext && (
                    <button
                        onClick={nextSlide}
                        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10
                       bg-white dark:bg-zinc-800 rounded-full p-3 shadow-lg
                       hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-all
                       hover:scale-110"
                        aria-label="Next days"
                    >
                        <ChevronRight className="w-6 h-6" />
                    </button>
                )}

                {/* Cards Container */}
                <div className="overflow-hidden px-2">
                    <div
                        className="flex gap-4 transition-transform duration-500 ease-out"
                        style={{
                            transform: `translateX(-${currentIndex * (100 / itemsPerView + 0.8)}%)`
                        }}
                    >
                        {contentItems.map((item, index) => (
                            <DayCard
                                key={item.id || index}
                                item={item}
                                dayNumber={index + 1}
                                onClick={() => onDayClick?.(item, index + 1)}
                            />
                        ))}
                    </div>
                </div>

                {/* Progress Dots */}
                <div className="flex justify-center gap-2 mt-6">
                    {Array.from({ length: contentItems.length }).map((_, index) => {
                        const isInView = index >= currentIndex && index < currentIndex + itemsPerView;
                        const isFirst = index === currentIndex;

                        return (
                            <button
                                key={index}
                                onClick={() => setCurrentIndex(Math.max(0, Math.min(index, contentItems.length - itemsPerView)))}
                                className={`h-2 rounded-full transition-all duration-300 ${isInView
                                        ? isFirst
                                            ? 'bg-purple-600 w-8'
                                            : 'bg-purple-400 w-6'
                                        : 'bg-zinc-300 dark:bg-zinc-600 w-2'
                                    }`}
                                aria-label={`Go to day ${index + 1}`}
                            />
                        );
                    })}
                </div>
            </div>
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
        'from-rose-500 to-pink-600',
        'from-cyan-500 to-blue-600',
        'from-amber-500 to-orange-600',
        'from-teal-500 to-green-600',
        'from-indigo-500 to-purple-600',
        'from-fuchsia-500 to-pink-600',
        'from-sky-500 to-blue-600',
        'from-yellow-500 to-orange-600',
        'from-emerald-500 to-teal-600',
    ];

    const gradient = gradients[(dayNumber - 1) % gradients.length];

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
        group-hover:border-purple-500/60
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
                    <h3 className="text-white font-bold text-lg line-clamp-3 leading-tight">
                        {item.title}
                    </h3>
                    <p className="text-white/90 text-sm line-clamp-4 leading-relaxed">
                        {item.caption}
                    </p>
                </div>

                {/* Strategy Badge */}
                {item.strategyNote && (
                    <div className="absolute bottom-24 left-6 right-6">
                        <div className="bg-white/20 backdrop-blur-sm rounded-lg px-3 py-1.5 text-white text-xs font-medium text-center line-clamp-1">
                            {item.strategyNote}
                        </div>
                    </div>
                )}

                {/* Time Badge */}
                <div className="absolute bottom-14 left-6 right-6">
                    <div className="bg-white/30 backdrop-blur-sm rounded-full px-3 py-1 text-white text-sm font-medium text-center flex items-center justify-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {item.scheduledTime || item.bestPostingTime || '6:00 PM'}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="absolute bottom-4 left-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onClick();
                        }}
                        className="flex-1 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-lg px-3 py-2 text-white text-sm font-medium transition flex items-center justify-center gap-1"
                    >
                        <Edit className="w-4 h-4" />
                        Edit
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onClick();
                        }}
                        className="flex-1 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-lg px-3 py-2 text-white text-sm font-medium transition flex items-center justify-center gap-1"
                    >
                        <Eye className="w-4 h-4" />
                        View
                    </button>
                </div>
            </div>
        </div>
    );
}
