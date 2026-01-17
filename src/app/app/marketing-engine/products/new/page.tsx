'use client';

// Product Creator - New Product Wizard
// Step-by-step process to generate AI product ideas for creators

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft,
    ArrowRight,
    Lightbulb,
    Users,
    Sparkles,
    Check,
    Loader2,
    TrendingUp,
    DollarSign
} from 'lucide-react';

type Step = 1 | 2 | 3 | 4 | 5;

export default function NewProductPage() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState<Step>(1);
    const [selectedInfluencer, setSelectedInfluencer] = useState<any>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [audienceInsights, setAudienceInsights] = useState<any>(null);
    const [productIdeas, setProductIdeas] = useState<any[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<any>(null);

    const steps = [
        { number: 1, title: 'Select Creator', icon: Users },
        { number: 2, title: 'Analyze Audience', icon: TrendingUp },
        { number: 3, title: 'Generate Ideas', icon: Lightbulb },
        { number: 4, title: 'Refine Product', icon: Sparkles },
        { number: 5, title: 'Review & Launch', icon: Check },
    ];

    const handleGenerateProducts = async () => {
        if (!selectedInfluencer) return;

        setIsGenerating(true);
        setCurrentStep(3);

        try {
            const response = await fetch('/api/marketing-engine/products/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    influencerId: selectedInfluencer.id,
                    numberOfIdeas: 3,
                }),
            });

            const result = await response.json();

            if (result.success) {
                setProductIdeas(result.data.products);
            } else {
                alert('Failed to generate products: ' + result.error.message);
            }
        } catch (error) {
            console.error('Error generating products:', error);
            alert('Failed to generate products');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => router.back()}
                        className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-white">AI Product Creator</h1>
                        <p className="text-gray-400">Generate product ideas for creators</p>
                    </div>
                </div>

                {/* Progress Steps */}
                <div className="mb-12">
                    <div className="flex items-center justify-between relative">
                        {/* Progress Line */}
                        <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-700 -z-10">
                            <div
                                className="h-full bg-gradient-to-r from-purple-600 to-blue-600 transition-all duration-500"
                                style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
                            />
                        </div>

                        {/* Steps */}
                        {steps.map((step) => {
                            const Icon = step.icon;
                            const isCompleted = currentStep > step.number;
                            const isActive = currentStep === step.number;

                            return (
                                <div key={step.number} className="flex flex-col items-center">
                                    <div
                                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${isCompleted
                                            ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
                                            : isActive
                                                ? 'bg-purple-600 text-white ring-4 ring-purple-600/30'
                                                : 'bg-gray-700 text-gray-400'
                                            }`}
                                    >
                                        {isCompleted ? (
                                            <Check className="w-5 h-5" />
                                        ) : (
                                            <Icon className="w-5 h-5" />
                                        )}
                                    </div>
                                    <p
                                        className={`mt-2 text-sm font-medium ${isActive ? 'text-white' : 'text-gray-500'
                                            }`}
                                    >
                                        {step.title}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Step Content */}
                <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 min-h-[500px]">
                    {currentStep === 1 && (
                        <Step1SelectCreator
                            selectedInfluencer={selectedInfluencer}
                            onSelect={setSelectedInfluencer}
                            onNext={() => {
                                if (selectedInfluencer) {
                                    handleGenerateProducts();
                                }
                            }}
                        />
                    )}

                    {currentStep === 2 && (
                        <Step2Analyzing isAnalyzing={isAnalyzing} />
                    )}

                    {currentStep === 3 && (
                        <Step3ProductIdeas
                            isGenerating={isGenerating}
                            productIdeas={productIdeas}
                            selectedProduct={selectedProduct}
                            onSelect={setSelectedProduct}
                            onNext={() => setCurrentStep(4)}
                        />
                    )}

                    {currentStep === 4 && selectedProduct && (
                        <Step4RefineProduct
                            product={selectedProduct}
                            onBack={() => setCurrentStep(3)}
                            onNext={() => setCurrentStep(5)}
                        />
                    )}

                    {currentStep === 5 && selectedProduct && (
                        <Step5Review
                            product={selectedProduct}
                            influencer={selectedInfluencer}
                            onBack={() => setCurrentStep(4)}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

// Step 1: Select Creator
function Step1SelectCreator({ selectedInfluencer, onSelect, onNext }: any) {
    const [search, setSearch] = useState('');
    const [influencers, setInfluencers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchInfluencers();
    }, []);

    const fetchInfluencers = async () => {
        try {
            const response = await fetch('/api/influencers?limit=20');
            const data = await response.json();
            setInfluencers(data.influencers || []);
        } catch (error) {
            console.error('Error fetching influencers:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredInfluencers = influencers.filter((inf) =>
        (inf.username || inf.name || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <h2 className="text-2xl font-bold text-white mb-4">Select a Creator</h2>
            <p className="text-gray-400 mb-6">
                Choose an influencer to generate product ideas for
            </p>

            {/* Search */}
            <input
                type="text"
                placeholder="Search creators..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 mb-6 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />

            {/* Influencer List */}
            <div className="space-y-3 mb-8 max-h-[300px] overflow-y-auto">
                {isLoading ? (
                    <div className="text-center py-8">
                        <Loader2 className="w-8 h-8 text-purple-500 animate-spin mx-auto" />
                    </div>
                ) : filteredInfluencers.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">No creators found</p>
                ) : (
                    filteredInfluencers.map((inf) => (
                        <div
                            key={inf.id}
                            onClick={() => onSelect(inf)}
                            className={`p-4 rounded-lg cursor-pointer transition-all ${selectedInfluencer?.id === inf.id
                                ? 'bg-purple-600/20 border-2 border-purple-500'
                                : 'bg-gray-700/30 border-2 border-transparent hover:border-gray-600'
                                }`}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold">
                                    {inf.avatar_url ? (
                                        <img src={inf.avatar_url} alt={inf.username} className="w-full h-full rounded-full object-cover" />
                                    ) : (
                                        <span>{(inf.username || inf.name || 'U')[0].toUpperCase()}</span>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-white font-medium">@{inf.username || inf.name}</h4>
                                    <p className="text-gray-400 text-sm">
                                        {inf.followers?.toLocaleString()} followers • {inf.niche || 'General'}
                                    </p>
                                </div>
                                {selectedInfluencer?.id === inf.id && (
                                    <Check className="w-6 h-6 text-purple-400" />
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Next Button */}
            <button
                onClick={onNext}
                disabled={!selectedInfluencer}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white py-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
            >
                Generate Product Ideas
                <ArrowRight className="w-5 h-5" />
            </button>
        </div>
    );
}

// Step 2: Analyzing (Loading State)
function Step2Analyzing({ isAnalyzing }: any) {
    return (
        <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-16 h-16 text-purple-500 animate-spin mb-6" />
            <h2 className="text-2xl font-bold text-white mb-2">Analyzing Audience...</h2>
            <p className="text-gray-400">AI is studying the creator's audience and content</p>
        </div>
    );
}

// Step 3: Product Ideas
function Step3ProductIdeas({ isGenerating, productIdeas, selectedProduct, onSelect, onNext }: any) {
    if (isGenerating) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <div className="relative">
                    <Loader2 className="w-16 h-16 text-purple-500 animate-spin mb-6" />
                    <Sparkles className="w-8 h-8 text-blue-400 absolute top-0 right-0 animate-pulse" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Generating Product Ideas...</h2>
                <p className="text-gray-400">Creating tailored products for this creator</p>
            </div>
        );
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-white mb-4">AI Product Ideas</h2>
            <p className="text-gray-400 mb-6">
                Select the product idea that resonates most with the creator's audience
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {productIdeas.map((product, index) => (
                    <ProductIdeaCard
                        key={product.id}
                        product={product}
                        isSelected={selectedProduct?.id === product.id}
                        onSelect={() => onSelect(product)}
                        rank={index + 1}
                    />
                ))}
            </div>

            <button
                onClick={onNext}
                disabled={!selectedProduct}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white py-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
            >
                Continue with Selected Product
                <ArrowRight className="w-5 h-5" />
            </button>
        </div>
    );
}

function ProductIdeaCard({ product, isSelected, onSelect, rank }: any) {
    const confidenceColor = product.confidence_score >= 90 ? 'text-green-400' : product.confidence_score >= 80 ? 'text-blue-400' : 'text-yellow-400';

    return (
        <div
            onClick={onSelect}
            className={`p-6 rounded-xl cursor-pointer transition-all ${isSelected
                ? 'bg-purple-600/20 border-2 border-purple-500 ring-4 ring-purple-500/30'
                : 'bg-gray-700/30 border-2 border-gray-600 hover:border-purple-500/50'
                }`}
        >
            {rank === 1 && (
                <div className="inline-block px-3 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-bold rounded-full mb-3">
                    RECOMMENDED
                </div>
            )}

            <h3 className="text-xl font-bold text-white mb-2">{product.product_name}</h3>

            <div className="flex items-center gap-4 mb-4">
                <div>
                    <p className="text-gray-400 text-xs">Confidence</p>
                    <p className={`text-lg font-bold ${confidenceColor}`}>{product.confidence_score}%</p>
                </div>
                <div>
                    <p className="text-gray-400 text-xs">Revenue Potential</p>
                    <p className="text-lg font-bold text-green-400">
                        ${(product.revenue_projection_min / 1000).toFixed(0)}K-${(product.revenue_projection_max / 1000).toFixed(0)}K
                    </p>
                </div>
            </div>

            <p className="text-gray-300 text-sm mb-4">{product.product_description}</p>

            <div className="space-y-2">
                {product.audience_analysis?.painPoints?.slice(0, 2).map((point: string, i: number) => (
                    <div key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
                        <p className="text-gray-400 text-sm">{point}</p>
                    </div>
                ))}
            </div>

            {isSelected && (
                <div className="mt-4 pt-4 border-t border-purple-500/30">
                    <p className="text-purple-300 text-sm font-medium flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        Selected
                    </p>
                </div>
            )}
        </div>
    );
}

// Step 4: Refine Product (Placeholder)
function Step4RefineProduct({ product, onBack, onNext }: any) {
    return (
        <div>
            <h2 className="text-2xl font-bold text-white mb-4">Refine Product</h2>
            <p className="text-gray-400 mb-6">Review and customize the product details</p>

            <div className="bg-gray-700/30 rounded-lg p-6 mb-6">
                <h3 className="text-xl font-bold text-white mb-4">{product.product_name}</h3>
                <p className="text-gray-300 mb-4">{product.product_description}</p>
                <p className="text-gray-400 text-sm">Editing features coming soon...</p>
            </div>

            <div className="flex gap-4">
                <button
                    onClick={onBack}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-4 rounded-lg font-medium transition-all"
                >
                    Back
                </button>
                <button
                    onClick={onNext}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                >
                    Continue
                    <ArrowRight className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}

// Step 5: Review & Launch (Placeholder)
function Step5Review({ product, influencer, onBack }: any) {
    const router = useRouter();

    return (
        <div>
            <h2 className="text-2xl font-bold text-white mb-4">Review & Launch</h2>
            <p className="text-gray-400 mb-6">Product is ready! Generate launch content next.</p>

            <div className="bg-gradient-to-br from-purple-600/20 to-blue-600/20 border border-purple-500/30 rounded-lg p-6 mb-6">
                <div className="flex items-center gap-4 mb-4">
                    <Check className="w-8 h-8 text-green-400" />
                    <div>
                        <h3 className="text-xl font-bold text-white">{product.product_name}</h3>
                        <p className="text-gray-300">For @{influencer?.username || influencer?.name}</p>
                    </div>
                </div>
                <p className="text-gray-300 mb-4">{product.product_description}</p>
                <div className="flex gap-4">
                    <div className="flex-1 bg-gray-800/50 rounded-lg p-4">
                        <p className="text-gray-400 text-sm">Revenue Potential</p>
                        <p className="text-green-400 text-xl font-bold">
                            ${(product.revenue_projection_min / 1000).toFixed(0)}K-${(product.revenue_projection_max / 1000).toFixed(0)}K
                        </p>
                    </div>
                    <div className="flex-1 bg-gray-800/50 rounded-lg p-4">
                        <p className="text-gray-400 text-sm">Your Earnings (30%)</p>
                        <p className="text-purple-400 text-xl font-bold">
                            ${((product.revenue_projection_min * 0.3) / 1000).toFixed(1)}K-${((product.revenue_projection_max * 0.3) / 1000).toFixed(1)}K
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex gap-4">
                <button
                    onClick={onBack}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-4 rounded-lg font-medium transition-all"
                >
                    Back
                </button>
                <button
                    onClick={() => router.push(`/app/marketing-engine/products/${product.id}`)}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                >
                    View Product Details
                    <ArrowRight className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}
