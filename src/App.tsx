import React, { useState, useRef, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { Camera, Upload, Loader2, ChevronLeft, Beef, Wheat, Droplets, Info, CheckCircle2, AlertCircle, Zap, Gem, Target, RefreshCcw, Edit2, LogIn, LogOut, Flame, X, ThumbsUp, ThumbsDown, Plus, Trash2, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Type } from "@google/genai";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { doc, setDoc, updateDoc, onSnapshot, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { cn } from './lib/utils';
import { AppState, MealAnalysis } from './types';
import { auth, db, googleProvider, OperationType, handleFirestoreError } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { LandingPage } from './components/LandingPage';
import { TermsPage, PrivacyPage, ContactPage } from './components/LegalPages';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const DEFAULT_GOAL = 2000;

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      type: "spring" as const,
      stiffness: 100,
      damping: 15
    } 
  }
};

// Error Boundary Component
class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean, errorInfo: string | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, errorInfo: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, errorInfo: error.message };
  }

  componentDidCatch(error: any, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-8 text-center space-y-6">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center text-red-600">
            <AlertCircle className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-zinc-900">Ops! Algo deu errado.</h1>
            <p className="text-zinc-500 max-w-xs mx-auto">
              Ocorreu um erro inesperado. Tente recarregar a página.
            </p>
          </div>
          {this.state.errorInfo && (
            <div className="bg-zinc-100 p-4 rounded-xl text-xs font-mono text-zinc-600 max-w-full overflow-auto text-left">
              {this.state.errorInfo}
            </div>
          )}
          <button
            onClick={() => window.location.reload()}
            className="bg-zinc-900 text-white px-8 py-3 rounded-2xl font-bold shadow-lg active:scale-95 transition-transform"
          >
            Recarregar App
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Componente de imagem com carregamento otimizado
function MealImage({ src, alt, className }: { src: string, alt: string, className?: string }) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div className={cn("relative overflow-hidden bg-zinc-100", className)}>
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-zinc-300 animate-spin" />
        </div>
      )}
      <img
        src={src}
        alt={alt}
        onLoad={() => setIsLoaded(true)}
        className={cn(
          "w-full h-full object-cover transition-opacity duration-700",
          isLoaded ? "opacity-100" : "opacity-0"
        )}
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

function MainApp() {
  const [state, setState] = useState<AppState>({
    view: 'landing',
    image: null,
    analysis: null,
    error: null,
    dailyGoal: DEFAULT_GOAL,
    totalCaloriesToday: 0,
    user: null,
    isAuthReady: false,
    customTips: [],
  });

  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState(state.dailyGoal.toString());
  const [isEditingTip, setIsEditingTip] = useState(false);
  const [tempTip, setTempTip] = useState("");
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [feedbackType, setFeedbackType] = useState<'suggestion' | 'bug'>('suggestion');
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [isAddingCustomTip, setIsAddingCustomTip] = useState(false);
  const [editingCustomTipIndex, setEditingCustomTipIndex] = useState<number | null>(null);
  const [tempCustomTip, setTempCustomTip] = useState("");
  const [showGoalNotification, setShowGoalNotification] = useState(false);
  const [lastNotifiedGoal, setLastNotifiedGoal] = useState<number | null>(null);

  // Goal Notification logic
  useEffect(() => {
    if (state.totalCaloriesToday >= state.dailyGoal && state.totalCaloriesToday > 0 && lastNotifiedGoal !== state.dailyGoal) {
      setShowGoalNotification(true);
      setLastNotifiedGoal(state.dailyGoal);
      const timer = setTimeout(() => setShowGoalNotification(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [state.totalCaloriesToday, state.dailyGoal, lastNotifiedGoal]);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setState(prev => ({ 
        ...prev, 
        user, 
        isAuthReady: true,
        view: user ? 'home' : 'landing' 
      }));
    });
    return () => unsubscribe();
  }, []);

  // Firestore Sync Listener
  useEffect(() => {
    if (!state.user) return;

    const userDocRef = doc(db, 'users', state.user.uid);
    const unsubscribe = onSnapshot(userDocRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        const today = new Date().toDateString();
        
        // Handle daily reset
        if (data.lastDate !== today) {
          updateDoc(userDocRef, {
            totalCaloriesToday: 0,
            lastDate: today
          }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${state.user?.uid}`));
          
          setState(prev => ({ 
            ...prev, 
            dailyGoal: data.dailyGoal || DEFAULT_GOAL,
            totalCaloriesToday: 0 
          }));
        } else {
          setState(prev => ({ 
            ...prev, 
            dailyGoal: data.dailyGoal || DEFAULT_GOAL,
            totalCaloriesToday: data.totalCaloriesToday || 0,
            tipPreferences: data.tipPreferences || { helpful: [], notHelpful: [], favorites: [] },
            customTips: data.customTips || []
          }));
        }
      } else {
        // Initialize user profile if it doesn't exist
        const today = new Date().toDateString();
        setDoc(userDocRef, {
          uid: state.user?.uid,
          dailyGoal: DEFAULT_GOAL,
          totalCaloriesToday: 0,
          lastDate: today
        }).catch(err => handleFirestoreError(err, OperationType.CREATE, `users/${state.user?.uid}`));
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${state.user?.uid}`);
    });

    return () => unsubscribe();
  }, [state.user]);

  const signIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error("Login error:", err);
      setState(prev => ({ ...prev, error: "Erro ao fazer login com Google." }));
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      reset();
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    try {
      setState(prev => ({ ...prev, view: 'camera', error: null }));
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setState(prev => ({ ...prev, view: 'home', error: "Não foi possível acessar a câmera. Tente fazer upload de uma foto." }));
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setState(prev => ({ ...prev, image: dataUrl }));
        stopCamera();
        analyzeMeal(dataUrl);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setState(prev => ({ ...prev, image: dataUrl }));
        analyzeMeal(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeMeal = async (base64Image: string) => {
    setState(prev => ({ ...prev, view: 'analyzing', error: null }));
    
    try {
      const imageData = base64Image.split(',')[1];
      
      const helpfulTips = state.tipPreferences?.helpful?.slice(-3).join('; ') || 'Nenhuma';
      const notHelpfulTips = state.tipPreferences?.notHelpful?.slice(-3).join('; ') || 'Nenhuma';
      const favoriteTips = state.tipPreferences?.favorites?.slice(-3).join('; ') || 'Nenhuma';

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: imageData,
                },
              },
              {
                text: `Analise esta refeição e forneça os dados nutricionais aproximados em português. 
                Contexto do usuário:
                - Meta diária: ${state.dailyGoal} kcal
                - Consumido hoje (antes desta refeição): ${state.totalCaloriesToday} kcal
                - Preferências de dicas (o que o usuário achou útil): ${helpfulTips}
                - O que o usuário NÃO achou útil: ${notHelpfulTips}
                - Dicas favoritas do usuário: ${favoriteTips}
                
                Forneça:
                1. Macronutrientes (proteína, carbos, gordura).
                2. Informações detalhadas (fibra, açúcar, sódio).
                3. Micronutrientes específicos (Vitamina A, Vitamina C, Ferro, Cálcio) se identificáveis.
                4. Principais vitaminas e minerais gerais.
                5. Uma 'healthTip' (Dica SnapCal) altamente personalizada que:
                   - Comente sobre o equilíbrio de macro/micronutrientes desta refeição específica.
                   - Dê um incentivo ou orientação baseada no progresso da meta calórica diária do usuário (ex: se está perto do limite, sugira moderação; se tem margem, sugira algo nutritivo).
                   - Evite repetir o estilo das dicas que o usuário marcou como NÃO úteis.
                   - Tente se inspirar no estilo das dicas que o usuário marcou como FAVORITAS.
                   - Seja motivador e focado em emagrecimento saudável.`,
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              mealName: { type: Type.STRING, description: "Nome da refeição" },
              calories: { type: Type.INTEGER, description: "Total de calorias" },
              protein: { type: Type.INTEGER, description: "Gramas de proteína" },
              carbs: { type: Type.INTEGER, description: "Gramas de carboidratos" },
              fat: { type: Type.INTEGER, description: "Gramas de gordura" },
              fiber: { type: Type.INTEGER, description: "Gramas de fibra" },
              sugar: { type: Type.INTEGER, description: "Gramas de açúcar" },
              sodium: { type: Type.INTEGER, description: "Miligramas de sódio" },
              vitaminA: { type: Type.STRING, description: "Quantidade de Vitamina A (ex: 200 IU ou 'Alta')" },
              vitaminC: { type: Type.STRING, description: "Quantidade de Vitamina C (ex: 15mg ou 'Moderada')" },
              iron: { type: Type.STRING, description: "Quantidade de Ferro (ex: 2mg ou 'Baixa')" },
              calcium: { type: Type.STRING, description: "Quantidade de Cálcio (ex: 100mg)" },
              description: { type: Type.STRING, description: "Breve descrição do que foi identificado" },
              healthTip: { type: Type.STRING, description: "Dica de saúde personalizada baseada nos nutrientes e na meta diária" },
              vitamins: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Lista das principais vitaminas" 
              },
              minerals: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Lista dos principais minerais" 
              },
            },
            required: ["mealName", "calories", "protein", "carbs", "fat", "description", "healthTip"],
          },
        },
      });

      const result = JSON.parse(response.text || '{}') as MealAnalysis;
      
      // Update Firestore
      if (state.user) {
        const userDocRef = doc(db, 'users', state.user.uid);
        await updateDoc(userDocRef, {
          totalCaloriesToday: state.totalCaloriesToday + result.calories
        }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${state.user?.uid}`));
      }

      setState(prev => ({ 
        ...prev, 
        view: 'result', 
        analysis: result,
        totalCaloriesToday: prev.totalCaloriesToday + result.calories
      }));
    } catch (err) {
      console.error("Analysis error:", err);
      setState(prev => ({ ...prev, view: 'home', error: "Erro ao analisar a imagem. Tente novamente." }));
    }
  };

  const handleTipFeedback = async (type: 'helpful' | 'not_helpful') => {
    if (!state.user || !state.analysis) return;

    const currentTip = state.analysis.healthTip;
    const newPreferences = { ...state.tipPreferences };
    
    if (type === 'helpful') {
      newPreferences.helpful = [...(newPreferences.helpful || []), currentTip].slice(-10);
    } else {
      newPreferences.notHelpful = [...(newPreferences.notHelpful || []), currentTip].slice(-10);
    }

    const userDocRef = doc(db, 'users', state.user.uid);
    await updateDoc(userDocRef, {
      tipPreferences: newPreferences
    }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${state.user?.uid}`));

    setState(prev => ({
      ...prev,
      analysis: {
        ...prev.analysis!,
        tipFeedback: type
      },
      tipPreferences: newPreferences
    }));
  };

  const toggleFavorite = async () => {
    if (!state.user || !state.analysis) return;

    const currentTip = state.analysis.healthTip;
    const newPreferences = { ...state.tipPreferences };
    const isCurrentlyFavorite = state.analysis.isFavorite;

    if (isCurrentlyFavorite) {
      newPreferences.favorites = (newPreferences.favorites || []).filter(tip => tip !== currentTip);
    } else {
      newPreferences.favorites = [...(newPreferences.favorites || []), currentTip];
    }

    const userDocRef = doc(db, 'users', state.user.uid);
    await updateDoc(userDocRef, {
      tipPreferences: newPreferences
    }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${state.user?.uid}`));

    setState(prev => ({
      ...prev,
      analysis: {
        ...prev.analysis!,
        isFavorite: !isCurrentlyFavorite
      },
      tipPreferences: newPreferences
    }));
  };

  const addCustomTip = async () => {
    if (!state.user || !tempCustomTip.trim()) return;
    
    const newTips = [...(state.customTips || []), tempCustomTip.trim()];
    const userDocRef = doc(db, 'users', state.user.uid);
    await updateDoc(userDocRef, {
      customTips: newTips
    }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${state.user?.uid}`));
    
    setTempCustomTip("");
    setIsAddingCustomTip(false);
  };

  const updateCustomTip = async (index: number) => {
    if (!state.user || !tempCustomTip.trim()) return;
    
    const newTips = [...(state.customTips || [])];
    newTips[index] = tempCustomTip.trim();
    const userDocRef = doc(db, 'users', state.user.uid);
    await updateDoc(userDocRef, {
      customTips: newTips
    }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${state.user?.uid}`));
    
    setTempCustomTip("");
    setEditingCustomTipIndex(null);
  };

  const deleteCustomTip = async (index: number) => {
    if (!state.user) return;
    
    const newTips = (state.customTips || []).filter((_, i) => i !== index);
    const userDocRef = doc(db, 'users', state.user.uid);
    await updateDoc(userDocRef, {
      customTips: newTips
    }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${state.user?.uid}`));
  };

  const reset = () => {
    stopCamera();
    setIsEditingTip(false);
    setTempTip("");
    setIsFeedbackModalOpen(false);
    setFeedbackMessage("");
    setFeedbackSuccess(false);
    setState(prev => ({
      ...prev,
      view: prev.user ? 'home' : 'landing',
      image: null,
      analysis: null,
      error: null,
    }));
  };

  const submitFeedback = async () => {
    if (!state.user || !feedbackMessage.trim()) return;
    
    setIsSubmittingFeedback(true);
    try {
      const feedbackPath = 'feedback';
      await addDoc(collection(db, feedbackPath), {
        uid: state.user.uid,
        type: feedbackType,
        message: feedbackMessage,
        createdAt: serverTimestamp()
      });
      setFeedbackSuccess(true);
      setFeedbackMessage("");
      setTimeout(() => {
        setIsFeedbackModalOpen(false);
        setFeedbackSuccess(false);
      }, 2000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'feedback');
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const resetDay = async () => {
    if (state.user) {
      const userDocRef = doc(db, 'users', state.user.uid);
      await updateDoc(userDocRef, {
        totalCaloriesToday: 0
      }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${state.user?.uid}`));
    }
    setState(prev => ({ ...prev, totalCaloriesToday: 0 }));
  };

  const saveGoal = async () => {
    const newGoal = parseInt(tempGoal);
    if (!isNaN(newGoal) && newGoal > 0) {
      if (state.user) {
        const userDocRef = doc(db, 'users', state.user.uid);
        await updateDoc(userDocRef, {
          dailyGoal: newGoal
        }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${state.user?.uid}`));
      }
      setState(prev => ({ ...prev, dailyGoal: newGoal }));
      setIsEditingGoal(false);
    }
  };

  const progressPercentage = Math.min(100, (state.totalCaloriesToday / state.dailyGoal) * 100);

  if (!state.isAuthReady) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-brand-600 animate-spin" />
      </div>
    );
  }

  if (state.view === 'landing') {
    return (
      <LandingPage 
        onStart={() => setState(prev => ({ ...prev, view: 'home' }))} 
        onLogin={signIn}
        isLoggedIn={!!state.user}
        onViewChange={(view) => setState(prev => ({ ...prev, view }))}
      />
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col max-w-md mx-auto shadow-2xl overflow-hidden relative">
      <AnimatePresence>
        {showGoalNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 20 }}
            exit={{ opacity: 0, y: -50 }}
            className="absolute top-0 left-4 right-4 z-50 bg-zinc-900 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10"
          >
            <div className="w-10 h-10 bg-brand-500 rounded-full flex items-center justify-center shrink-0">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold">Meta Atingida! 🎯</p>
              <p className="text-xs text-zinc-400">Você alcançou seu objetivo de calorias hoje. Parabéns!</p>
            </div>
            <button 
              onClick={() => setShowGoalNotification(false)}
              className="p-1 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-zinc-500" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {state.view === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 flex flex-col p-8"
          >
            <div className="flex justify-between items-center mb-4">
              <button 
                onClick={() => setState(prev => ({ ...prev, view: 'landing' }))}
                className="text-xs font-bold text-zinc-400 hover:text-zinc-600 uppercase tracking-widest"
              >
                Sobre o App
              </button>
              {state.user ? (
                <button onClick={logout} className="flex items-center gap-2 text-zinc-400 hover:text-zinc-600 text-sm font-medium">
                  <LogOut className="w-4 h-4" />
                  Sair
                </button>
              ) : (
                <button onClick={signIn} className="flex items-center gap-2 text-brand-600 hover:text-brand-700 text-sm font-bold">
                  <LogIn className="w-4 h-4" />
                  Login com Google
                </button>
              )}
            </div>

            <div className="flex-1 flex flex-col justify-center items-center text-center space-y-8">
              <div className="w-20 h-20 bg-brand-500 rounded-3xl flex items-center justify-center shadow-lg shadow-brand-500/20 rotate-3">
                <Camera className="w-10 h-10 text-white" />
              </div>
              
              <div className="space-y-4">
                <h1 className="text-5xl font-bold tracking-tight text-zinc-900">
                  Snap<span className="text-brand-600">Cal</span>
                </h1>
                <p className="text-xl text-zinc-600 leading-relaxed">
                  Tire uma foto. <br />
                  <span className="font-semibold text-zinc-900">Emagreça de verdade.</span>
                </p>
              </div>

              {state.user ? (
                <>
                  <div className="w-full bg-white p-6 rounded-[32px] border border-zinc-100 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-zinc-500">
                        <Target className="w-5 h-5" />
                        <span className="text-sm font-bold uppercase tracking-widest">Meta Diária</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setIsFeedbackModalOpen(true)}
                          className="p-2 hover:bg-zinc-50 rounded-full transition-colors text-zinc-400 hover:text-brand-600"
                          title="Enviar Feedback"
                        >
                          <Info className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => setIsEditingGoal(!isEditingGoal)}
                          className="p-2 hover:bg-zinc-50 rounded-full transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-zinc-400" />
                        </button>
                      </div>
                    </div>

                    {isEditingGoal ? (
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={tempGoal}
                          onChange={(e) => setTempGoal(e.target.value)}
                          className="flex-1 bg-zinc-50 border-2 border-brand-100 rounded-xl px-4 py-2 font-bold text-lg focus:outline-none focus:border-brand-500"
                          autoFocus
                        />
                        <button
                          onClick={saveGoal}
                          className="bg-brand-600 text-white px-4 py-2 rounded-xl font-bold"
                        >
                          OK
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-end justify-between">
                          <p className="text-4xl font-bold text-zinc-900">
                            {state.totalCaloriesToday}
                            <span className="text-lg text-zinc-400 font-medium ml-2">/ {state.dailyGoal} kcal</span>
                          </p>
                          <button 
                            onClick={resetDay}
                            className="text-zinc-300 hover:text-zinc-500 transition-colors"
                            title="Resetar dia"
                          >
                            <RefreshCcw className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <div className="h-3 w-full bg-zinc-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercentage}%` }}
                            className={cn(
                              "h-full transition-all duration-1000",
                              progressPercentage > 100 ? "bg-red-500" : "bg-brand-500"
                            )}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Custom Health Tips Section */}
                  <div className="w-full bg-white p-6 rounded-[32px] border border-zinc-100 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-zinc-500">
                        <CheckCircle2 className="w-5 h-5" />
                        <span className="text-sm font-bold uppercase tracking-widest">Minhas Dicas</span>
                      </div>
                      <button 
                        onClick={() => {
                          setTempCustomTip("");
                          setIsAddingCustomTip(true);
                          setEditingCustomTipIndex(null);
                        }}
                        className="p-2 hover:bg-zinc-50 rounded-full transition-colors text-brand-600"
                        title="Adicionar Dica"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    {isAddingCustomTip && (
                      <div className="space-y-3">
                        <textarea
                          value={tempCustomTip}
                          onChange={(e) => setTempCustomTip(e.target.value)}
                          placeholder="Escreva sua dica personalizada..."
                          className="w-full bg-zinc-50 border-2 border-brand-100 rounded-xl p-3 text-sm focus:outline-none focus:border-brand-500 min-h-[80px]"
                          autoFocus
                        />
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => setIsAddingCustomTip(false)}
                            className="px-3 py-1.5 text-xs font-bold text-zinc-500"
                          >
                            Cancelar
                          </button>
                          <button
                            onClick={addCustomTip}
                            className="bg-brand-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow-md"
                          >
                            Salvar
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="space-y-3">
                      {state.customTips && state.customTips.length > 0 ? (
                        state.customTips.map((tip, index) => (
                          <div key={index} className="group relative bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                            {editingCustomTipIndex === index ? (
                              <div className="space-y-3">
                                <textarea
                                  value={tempCustomTip}
                                  onChange={(e) => setTempCustomTip(e.target.value)}
                                  className="w-full bg-white border-2 border-brand-100 rounded-xl p-2 text-sm focus:outline-none focus:border-brand-500 min-h-[60px]"
                                  autoFocus
                                />
                                <div className="flex gap-2 justify-end">
                                  <button
                                    onClick={() => setEditingCustomTipIndex(null)}
                                    className="px-2 py-1 text-[10px] font-bold text-zinc-500"
                                  >
                                    Cancelar
                                  </button>
                                  <button
                                    onClick={() => updateCustomTip(index)}
                                    className="bg-brand-600 text-white px-3 py-1 rounded-lg text-[10px] font-bold"
                                  >
                                    Atualizar
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <p className="text-sm text-zinc-700 leading-relaxed pr-8 italic">
                                  "{tip}"
                                </p>
                                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button
                                    onClick={() => {
                                      setTempCustomTip(tip);
                                      setEditingCustomTipIndex(index);
                                      setIsAddingCustomTip(false);
                                    }}
                                    className="p-1.5 hover:bg-zinc-200 rounded-full text-zinc-400 hover:text-brand-600"
                                  >
                                    <Edit2 className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => deleteCustomTip(index)}
                                    className="p-1.5 hover:bg-zinc-200 rounded-full text-zinc-400 hover:text-red-600"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        ))
                      ) : (
                        !isAddingCustomTip && (
                          <p className="text-xs text-zinc-400 text-center py-4">
                            Você ainda não tem dicas personalizadas. <br />
                            Toque no + para adicionar uma!
                          </p>
                        )
                      )}
                    </div>
                  </div>

                  {/* Favorite Health Tips Section */}
                  {state.tipPreferences?.favorites && state.tipPreferences.favorites.length > 0 && (
                    <div className="w-full bg-white p-6 rounded-[32px] border border-zinc-100 shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-zinc-500">
                          <Star className="w-5 h-5 text-yellow-500 fill-current" />
                          <span className="text-sm font-bold uppercase tracking-widest">Dicas Favoritas</span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {state.tipPreferences.favorites.map((tip, index) => (
                          <div key={index} className="bg-yellow-50/50 p-4 rounded-2xl border border-yellow-100">
                            <p className="text-sm text-zinc-700 leading-relaxed italic">
                              "{tip}"
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="bg-brand-50 p-8 rounded-[32px] border border-brand-100 space-y-4">
                  <p className="text-brand-900 font-medium">
                    Faça login para salvar seu progresso e sincronizar entre dispositivos!
                  </p>
                  <button
                    onClick={signIn}
                    className="w-full bg-brand-600 text-white font-bold py-4 rounded-2xl shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-3"
                  >
                    <LogIn className="w-5 h-5" />
                    Entrar com Google
                  </button>
                </div>
              )}

              {state.error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-start gap-3 text-sm animate-shake">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p>{state.error}</p>
                </div>
              )}

              <div className="flex justify-center gap-6 py-4">
                <button 
                  onClick={() => setState(prev => ({ ...prev, view: 'privacy' }))}
                  className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest hover:text-brand-600 transition-colors"
                >
                  Privacidade
                </button>
                <button 
                  onClick={() => setState(prev => ({ ...prev, view: 'terms' }))}
                  className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest hover:text-brand-600 transition-colors"
                >
                  Termos
                </button>
                <button 
                  onClick={() => setState(prev => ({ ...prev, view: 'contact' }))}
                  className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest hover:text-brand-600 transition-colors"
                >
                  Contato
                </button>
              </div>
            </div>

            <div className="space-y-4 pb-8">
              <button
                onClick={startCamera}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-5 rounded-2xl shadow-xl shadow-brand-600/20 transition-all active:scale-95 flex items-center justify-center gap-3 text-lg"
              >
                <Camera className="w-6 h-6" />
                Tirar Foto agora
              </button>
              
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-white border-2 border-zinc-200 hover:border-brand-500 text-zinc-700 font-semibold py-4 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                <Upload className="w-5 h-5" />
                Escolher da galeria
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
              />
            </div>
          </motion.div>
        )}

        {state.view === 'privacy' && (
          <PrivacyPage key="privacy" onBack={() => setState(prev => ({ ...prev, view: prev.user ? 'home' : 'landing' }))} />
        )}

        {state.view === 'terms' && (
          <TermsPage key="terms" onBack={() => setState(prev => ({ ...prev, view: prev.user ? 'home' : 'landing' }))} />
        )}

        {state.view === 'contact' && (
          <ContactPage key="contact" onBack={() => setState(prev => ({ ...prev, view: prev.user ? 'home' : 'landing' }))} />
        )}

        {state.view === 'camera' && (
          <motion.div
            key="camera"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 bg-black flex flex-col relative"
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="flex-1 object-cover"
            />
            <canvas ref={canvasRef} className="hidden" />
            
            <div className="absolute top-6 left-6">
              <button
                onClick={reset}
                className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            </div>

            <div className="absolute bottom-12 left-0 right-0 flex justify-center items-center gap-8">
              <button
                onClick={capturePhoto}
                className="w-20 h-20 bg-white rounded-full border-8 border-white/30 shadow-2xl active:scale-90 transition-transform"
              />
            </div>
          </motion.div>
        )}

        {state.view === 'analyzing' && (
          <motion.div
            key="analyzing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-8"
          >
            <div className="relative">
              <div className="w-32 h-32 rounded-full border-4 border-brand-100 border-t-brand-600 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-brand-600 animate-pulse" />
              </div>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-zinc-900">Analisando sua refeição...</h2>
              <p className="text-zinc-500">Nossa IA está calculando as calorias e nutrientes para você.</p>
            </div>

            {state.image && (
              <div className="w-48 h-48 rounded-3xl overflow-hidden shadow-2xl border-4 border-white rotate-2">
                <MealImage src={state.image} alt="Refeição" className="w-full h-full" />
              </div>
            )}
          </motion.div>
        )}

        {state.view === 'result' && state.analysis && (
          <motion.div
            key="result"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col"
          >
            <div className="relative h-64">
              <MealImage src={state.image!} alt="Refeição" className="w-full h-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <button
                onClick={reset}
                className="absolute top-6 left-6 p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div className="absolute bottom-6 left-8 right-8">
                <h2 className="text-3xl font-bold text-white leading-tight">
                  {state.analysis.mealName}
                </h2>
              </div>
            </div>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="flex-1 bg-white rounded-t-[40px] -mt-10 p-8 space-y-8 overflow-y-auto"
            >
              {/* Progress Summary in Result */}
              <motion.div variants={itemVariants} className="bg-zinc-900 text-white p-6 rounded-3xl space-y-4 shadow-xl">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-brand-400" />
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Progresso Diário</span>
                  </div>
                  <span className="text-xs font-bold text-brand-400">{Math.round(progressPercentage)}%</span>
                </div>
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercentage}%` }}
                    className={cn(
                      "h-full transition-all duration-1000",
                      progressPercentage > 100 ? "bg-red-400" : "bg-brand-400"
                    )}
                  />
                </div>
                <p className="text-sm text-zinc-400">
                  Você consumiu <span className="text-white font-bold">{state.totalCaloriesToday}</span> de <span className="text-white font-bold">{state.dailyGoal}</span> kcal hoje.
                </p>

                {/* Recharts Bar Chart */}
                <div className="h-48 w-full mt-4 bg-zinc-800/50 rounded-2xl p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: 'Consumido', value: state.totalCaloriesToday },
                      { name: 'Meta', value: state.dailyGoal }
                    ]}>
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                      />
                      <YAxis hide />
                      <Tooltip 
                        cursor={{ fill: 'transparent' }}
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-zinc-900 border border-zinc-700 p-2 rounded-lg shadow-xl">
                                <p className="text-xs font-bold text-white">{`${payload[0].value} kcal`}</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40}>
                        <Cell fill={progressPercentage > 100 ? '#f87171' : '#10b981'} />
                        <Cell fill="#334155" />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4">
                <div className="bg-orange-50 p-5 rounded-3xl space-y-1">
                  <div className="flex items-center gap-2 text-orange-600">
                    <Flame className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">Calorias</span>
                  </div>
                  <p className="text-3xl font-bold text-zinc-900">{state.analysis.calories}</p>
                  <p className="text-xs text-orange-700/60 font-medium">kcal totais</p>
                </div>
                
                <div className="bg-blue-50 p-5 rounded-3xl space-y-1">
                  <div className="flex items-center gap-2 text-blue-600">
                    <Beef className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">Proteína</span>
                  </div>
                  <p className="text-3xl font-bold text-zinc-900">{state.analysis.protein}g</p>
                  <p className="text-xs text-blue-700/60 font-medium">essencial</p>
                </div>

                <div className="bg-emerald-50 p-5 rounded-3xl space-y-1">
                  <div className="flex items-center gap-2 text-emerald-600">
                    <Wheat className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">Carbos</span>
                  </div>
                  <p className="text-3xl font-bold text-zinc-900">{state.analysis.carbs}g</p>
                  <p className="text-xs text-emerald-700/60 font-medium">energia</p>
                </div>

                <div className="bg-purple-50 p-5 rounded-3xl space-y-1">
                  <div className="flex items-center gap-2 text-purple-600">
                    <Droplets className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">Gordura</span>
                  </div>
                  <p className="text-3xl font-bold text-zinc-900">{state.analysis.fat}g</p>
                  <p className="text-xs text-purple-700/60 font-medium">saudável</p>
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="bg-zinc-50 p-6 rounded-[32px] border border-zinc-100 space-y-4">
                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Informações Detalhadas</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-zinc-500 uppercase">Fibra</p>
                    <p className="text-xl font-bold text-zinc-900">{state.analysis.fiber || 0}g</p>
                  </div>
                  <div className="space-y-1 border-x border-zinc-200 px-4">
                    <p className="text-xs font-bold text-zinc-500 uppercase">Açúcar</p>
                    <p className="text-xl font-bold text-zinc-900">{state.analysis.sugar || 0}g</p>
                  </div>
                  <div className="space-y-1 pl-4">
                    <p className="text-xs font-bold text-zinc-500 uppercase">Sódio</p>
                    <p className="text-xl font-bold text-zinc-900">{state.analysis.sodium || 0}mg</p>
                  </div>
                </div>
              </motion.div>

              {(state.analysis.vitaminA || state.analysis.vitaminC || state.analysis.iron || state.analysis.calcium) && (
                <motion.div variants={itemVariants} className="bg-zinc-50 p-6 rounded-[32px] border border-zinc-100 space-y-4">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Micronutrientes</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {state.analysis.vitaminA && (
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-zinc-500 uppercase">Vitamina A</p>
                        <p className="text-lg font-bold text-zinc-900">{state.analysis.vitaminA}</p>
                      </div>
                    )}
                    {state.analysis.vitaminC && (
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-zinc-500 uppercase">Vitamina C</p>
                        <p className="text-lg font-bold text-zinc-900">{state.analysis.vitaminC}</p>
                      </div>
                    )}
                    {state.analysis.iron && (
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-zinc-500 uppercase">Ferro</p>
                        <p className="text-lg font-bold text-zinc-900">{state.analysis.iron}</p>
                      </div>
                    )}
                    {state.analysis.calcium && (
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-zinc-500 uppercase">Cálcio</p>
                        <p className="text-lg font-bold text-zinc-900">{state.analysis.calcium}</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {(state.analysis.vitamins?.length || state.analysis.minerals?.length) && (
                <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4">
                  {state.analysis.vitamins && state.analysis.vitamins.length > 0 && (
                    <div className="bg-yellow-50 p-5 rounded-3xl space-y-2">
                      <div className="flex items-center gap-2 text-yellow-600">
                        <Zap className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-wider">Vitaminas</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {state.analysis.vitamins.map((v, i) => (
                          <span key={i} className="text-[10px] bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-medium">
                            {v}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {state.analysis.minerals && state.analysis.minerals.length > 0 && (
                    <div className="bg-cyan-50 p-5 rounded-3xl space-y-2">
                      <div className="flex items-center gap-2 text-cyan-600">
                        <Gem className="w-5 h-5" />
                        <span className="text-xs font-bold uppercase tracking-wider">Minerais</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {state.analysis.minerals.map((m, i) => (
                          <span key={i} className="text-[10px] bg-cyan-100 text-cyan-800 px-2 py-0.5 rounded-full font-medium">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              <motion.div variants={itemVariants} className="space-y-4">
                <div className="flex items-center gap-2 text-zinc-400">
                  <Info className="w-5 h-5" />
                  <h3 className="text-sm font-bold uppercase tracking-widest">Análise da IA</h3>
                </div>
                <p className="text-zinc-600 leading-relaxed">
                  {state.analysis.description}
                </p>
              </motion.div>

              <motion.div variants={itemVariants} className="bg-brand-50 p-6 rounded-3xl border border-brand-100 space-y-3 relative group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-brand-600">
                    <CheckCircle2 className="w-5 h-5" />
                    <h3 className="font-bold">Dica SnapCal</h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={toggleFavorite}
                      className={cn(
                        "p-2 rounded-full transition-all",
                        state.analysis.isFavorite 
                          ? "text-yellow-500 bg-yellow-50" 
                          : "text-zinc-400 hover:text-yellow-500 hover:bg-yellow-50"
                      )}
                      title={state.analysis.isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                    >
                      <Star className={cn("w-5 h-5", state.analysis.isFavorite && "fill-current")} />
                    </button>
                    {!isEditingTip && (
                      <button 
                        onClick={() => {
                          setTempTip(state.analysis?.healthTip || "");
                          setIsEditingTip(true);
                        }}
                        className="p-2 hover:bg-brand-100 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                        title="Editar Dica"
                      >
                        <Edit2 className="w-4 h-4 text-brand-600" />
                      </button>
                    )}
                  </div>
                </div>

                {isEditingTip ? (
                  <div className="space-y-3">
                    <textarea
                      value={tempTip}
                      onChange={(e) => setTempTip(e.target.value)}
                      className="w-full bg-white border-2 border-brand-200 rounded-xl p-3 text-sm text-brand-900 focus:outline-none focus:border-brand-500 min-h-[100px]"
                      autoFocus
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setIsEditingTip(false)}
                        className="px-3 py-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-700"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={() => {
                          if (state.analysis) {
                            setState(prev => ({
                              ...prev,
                              analysis: {
                                ...prev.analysis!,
                                healthTip: tempTip
                              }
                            }));
                          }
                          setIsEditingTip(false);
                        }}
                        className="bg-brand-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow-md"
                      >
                        Salvar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-brand-900 text-sm leading-relaxed italic">
                      "{state.analysis.healthTip}"
                    </p>
                    
                    {!state.analysis.tipFeedback ? (
                      <div className="flex items-center gap-3 pt-2">
                        <span className="text-[10px] font-bold text-brand-400 uppercase tracking-widest">Esta dica foi útil?</span>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleTipFeedback('helpful')}
                            className="p-2 hover:bg-brand-100 rounded-full transition-colors group/btn"
                            title="Útil"
                          >
                            <ThumbsUp className="w-4 h-4 text-brand-400 group-hover/btn:text-brand-600" />
                          </button>
                          <button 
                            onClick={() => handleTipFeedback('not_helpful')}
                            className="p-2 hover:bg-brand-100 rounded-full transition-colors group/btn"
                            title="Não útil"
                          >
                            <ThumbsDown className="w-4 h-4 text-brand-400 group-hover/btn:text-brand-600" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 pt-2 text-[10px] font-bold text-brand-600 uppercase tracking-widest">
                        <CheckCircle2 className="w-3 h-3" />
                        Obrigado pelo seu feedback!
                      </div>
                    )}
                  </div>
                )}
              </motion.div>

              <motion.button
                variants={itemVariants}
                onClick={reset}
                className="w-full bg-zinc-900 text-white font-bold py-5 rounded-2xl shadow-xl transition-all active:scale-95"
              >
                Nova Refeição
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feedback Modal */}
      <AnimatePresence>
        {isFeedbackModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFeedbackModalOpen(false)}
              className="absolute inset-0 bg-zinc-900/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white rounded-[32px] p-8 shadow-2xl max-w-md w-full space-y-6 border border-zinc-100"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-zinc-900">Enviar Feedback</h3>
                <button 
                  onClick={() => setIsFeedbackModalOpen(false)}
                  className="p-2 hover:bg-zinc-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-zinc-400" />
                </button>
              </div>

              {feedbackSuccess ? (
                <div className="py-8 text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                  </div>
                  <p className="text-zinc-900 font-bold">Feedback enviado com sucesso!</p>
                  <p className="text-zinc-500 text-sm">Obrigado por nos ajudar a melhorar o SnapCal.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setFeedbackType('suggestion')}
                      className={cn(
                        "flex-1 py-2 rounded-xl text-sm font-bold transition-all",
                        feedbackType === 'suggestion' 
                          ? "bg-brand-600 text-white shadow-lg shadow-brand-600/20" 
                          : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
                      )}
                    >
                      Sugestão
                    </button>
                    <button
                      onClick={() => setFeedbackType('bug')}
                      className={cn(
                        "flex-1 py-2 rounded-xl text-sm font-bold transition-all",
                        feedbackType === 'bug' 
                          ? "bg-red-600 text-white shadow-lg shadow-red-600/20" 
                          : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
                      )}
                    >
                      Bug
                    </button>
                  </div>

                  <textarea
                    value={feedbackMessage}
                    onChange={(e) => setFeedbackMessage(e.target.value)}
                    placeholder={feedbackType === 'suggestion' ? "Como podemos melhorar?" : "O que aconteceu de errado?"}
                    className="w-full bg-zinc-50 border-2 border-zinc-100 rounded-2xl p-4 text-sm text-zinc-900 focus:outline-none focus:border-brand-500 min-h-[150px] transition-colors"
                  />

                  <button
                    onClick={submitFeedback}
                    disabled={isSubmittingFeedback || !feedbackMessage.trim()}
                    className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-bold hover:bg-zinc-800 transition-all active:scale-95 shadow-lg disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
                  >
                    {isSubmittingFeedback ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      'Enviar Feedback'
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
