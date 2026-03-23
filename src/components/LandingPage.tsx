import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Zap, Target, Shield, ChevronRight, CheckCircle2, Star, Users, ArrowRight, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface LandingPageProps {
  onStart: () => void;
  onLogin: () => void;
  isLoggedIn: boolean;
  onViewChange: (view: 'terms' | 'privacy' | 'contact') => void;
}

export function LandingPage({ onStart, onLogin, isLoggedIn, onViewChange }: LandingPageProps) {
  const [showAgencyPopup, setShowAgencyPopup] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowAgencyPopup(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-white text-zinc-900 overflow-x-hidden">
      {/* Agency Popup */}
      <AnimatePresence>
        {showAgencyPopup && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAgencyPopup(false)}
              className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white rounded-[32px] p-8 md:p-12 shadow-2xl max-w-md w-full text-center space-y-6 border border-zinc-100"
            >
              <button 
                onClick={() => setShowAgencyPopup(false)}
                className="absolute top-6 right-6 p-2 hover:bg-zinc-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-zinc-400" />
              </button>

              <div className="w-20 h-20 bg-brand-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
                <Zap className="w-10 h-10 text-brand-600" />
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-zinc-900">SnapCal</h3>
                <p className="text-zinc-500 leading-relaxed">
                  Aplicativo desenvolvido pela agência <span className="text-brand-600 font-bold">Stc Mobile</span>.
                </p>
              </div>

              <button
                onClick={() => setShowAgencyPopup(false)}
                className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-bold hover:bg-zinc-800 transition-all active:scale-95 shadow-lg"
              >
                Entendido
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-bottom border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-600/20">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight">
              Snap<span className="text-brand-600">Cal</span>
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-500">
            <a href="#features" className="hover:text-zinc-900 transition-colors">Funcionalidades</a>
            <a href="#how-it-works" className="hover:text-zinc-900 transition-colors">Como Funciona</a>
            <a href="#about" className="hover:text-zinc-900 transition-colors">Sobre</a>
          </div>

          <div className="flex items-center gap-4">
            {!isLoggedIn ? (
              <button 
                onClick={onLogin}
                className="text-sm font-bold text-zinc-900 hover:text-brand-600 transition-colors"
              >
                Entrar
              </button>
            ) : (
              <span className="text-sm font-medium text-zinc-400">Conectado</span>
            )}
            <button 
              onClick={onStart}
              className="bg-zinc-900 text-white px-6 py-2.5 rounded-full text-sm font-bold shadow-lg hover:bg-zinc-800 transition-all active:scale-95"
            >
              {isLoggedIn ? 'Ir para o App' : 'Começar Grátis'}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.15,
                  delayChildren: 0.2,
                },
              },
            }}
            className="space-y-8"
          >
            <motion.div 
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 }
              }}
              className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest"
            >
              <Zap className="w-4 h-4" />
              IA Nutricional de Última Geração
            </motion.div>
            
            <motion.h1 
              variants={{
                hidden: { opacity: 0, y: 30 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] } }
              }}
              className="text-6xl md:text-8xl font-bold leading-[0.9] tracking-tight text-zinc-900"
            >
              Sua foto, <br />
              sua <span className="text-brand-600">saúde.</span>
            </motion.h1>
            
            <motion.p 
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 }
              }}
              className="text-xl text-zinc-500 leading-relaxed max-w-lg"
            >
              O SnapCal utiliza inteligência artificial avançada para analisar suas refeições instantaneamente. Basta uma foto para saber calorias, macros e receber dicas personalizadas.
            </motion.p>

            <motion.div 
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 }
              }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <button 
                onClick={onStart}
                className="bg-brand-600 text-white px-10 py-5 rounded-2xl text-lg font-bold shadow-2xl shadow-brand-600/30 hover:bg-brand-700 transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                Começar agora
                <ArrowRight className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-4 px-4">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map(i => (
                    <img 
                      key={i}
                      src={`https://picsum.photos/seed/user${i}/100/100`} 
                      className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                      alt="User"
                      referrerPolicy="no-referrer"
                    />
                  ))}
                </div>
                <div className="text-sm">
                  <div className="flex items-center gap-1 text-yellow-500">
                    <Star className="w-3 h-3 fill-current" />
                    <Star className="w-3 h-3 fill-current" />
                    <Star className="w-3 h-3 fill-current" />
                    <Star className="w-3 h-3 fill-current" />
                    <Star className="w-3 h-3 fill-current" />
                  </div>
                  <p className="text-zinc-400 font-medium">+10k usuários ativos</p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1, ease: [0.21, 0.47, 0.32, 0.98], delay: 0.4 }}
            className="relative"
          >
            <motion.div 
              whileHover={{ scale: 1.02, rotate: -1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="relative z-10 rounded-[48px] overflow-hidden shadow-2xl border-8 border-white"
            >
              <img 
                src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800&h=1000" 
                alt="Prato Saudável" 
                className="w-full h-auto"
                referrerPolicy="no-referrer"
              />
            </motion.div>
            {/* Floating Cards */}
            <motion.div 
              initial={{ opacity: 0, x: 50, y: -50 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ delay: 1, duration: 0.8, type: "spring" }}
              className="absolute -top-10 -right-10 z-20 bg-white p-6 rounded-3xl shadow-xl border border-zinc-100 flex items-center gap-4"
            >
              <motion.div 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600"
              >
                <Flame className="w-6 h-6" />
              </motion.div>
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase">Calorias</p>
                <p className="text-2xl font-bold text-zinc-900">450 kcal</p>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: -50, y: 50 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ delay: 1.2, duration: 0.8, type: "spring" }}
              className="absolute -bottom-10 -left-10 z-20 bg-zinc-900 p-6 rounded-3xl shadow-xl flex items-center gap-4 text-white"
            >
              <motion.div 
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-12 h-12 bg-brand-500 rounded-2xl flex items-center justify-center"
              >
                <CheckCircle2 className="w-6 h-6" />
              </motion.div>
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Meta Diária</p>
                <p className="text-2xl font-bold">85% Concluído</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-20 space-y-4">
            <h2 className="text-4xl font-bold tracking-tight text-zinc-900">Tudo o que você precisa para uma vida saudável</h2>
            <p className="text-zinc-500">Tecnologia de ponta para simplificar sua nutrição diária.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Camera className="w-8 h-8" />,
                title: "Análise por Foto",
                desc: "Chega de digitar. Tire uma foto do seu prato e deixe nossa IA identificar cada ingrediente e suas calorias.",
                color: "bg-blue-50 text-blue-600"
              },
              {
                icon: <Zap className="w-8 h-8" />,
                title: "Dicas em Tempo Real",
                desc: "Receba orientações personalizadas baseadas no que você está comendo e no quanto falta para sua meta.",
                color: "bg-brand-50 text-brand-600"
              },
              {
                icon: <Shield className="w-8 h-8" />,
                title: "Sincronização Segura",
                desc: "Seus dados estão seguros e sempre com você. Acesse seu progresso de qualquer dispositivo com Firebase.",
                color: "bg-emerald-50 text-emerald-600"
              }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-10 rounded-[40px] border border-zinc-100 shadow-sm hover:shadow-xl transition-all group"
              >
                <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform", feature.color)}>
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-bold mb-4 text-zinc-900">{feature.title}</h3>
                <p className="text-zinc-500 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-20 items-center">
            <div className="space-y-12">
              <div className="space-y-4">
                <h2 className="text-5xl font-bold tracking-tight text-zinc-900">Como o SnapCal transforma sua rotina</h2>
                <p className="text-zinc-500 text-lg">Três passos simples para o controle total da sua alimentação.</p>
              </div>

              <div className="space-y-8">
                {[
                  { step: "01", title: "Capture", desc: "Tire uma foto nítida da sua refeição usando a câmera do app." },
                  { step: "02", title: "Analise", desc: "Nossa IA processa a imagem e calcula os macronutrientes em segundos." },
                  { step: "03", title: "Evolua", desc: "Acompanhe seu progresso diário e receba dicas para bater suas metas." }
                ].map((item, i) => (
                  <div key={i} className="flex gap-6">
                    <span className="text-4xl font-bold text-brand-200 font-mono">{item.step}</span>
                    <div className="space-y-2">
                      <h4 className="text-xl font-bold text-zinc-900">{item.title}</h4>
                      <p className="text-zinc-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="aspect-square bg-brand-600 rounded-[64px] rotate-3 absolute inset-0 -z-10 opacity-10" />
              <img 
                src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800&h=800" 
                alt="Exemplo de Refeição" 
                className="rounded-[64px] shadow-2xl -rotate-3 hover:rotate-0 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Visual Gallery Section */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-20 space-y-4">
            <h2 className="text-4xl font-bold tracking-tight text-zinc-900">Veja a IA em ação</h2>
            <p className="text-zinc-500 text-lg">Pratos reais analisados com precisão cirúrgica.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { url: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&q=80&w=400&h=500", label: "Salada Mediterrânea" },
              { url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=400&h=500", label: "Bowl de Proteína" },
              { url: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&q=80&w=400&h=500", label: "Salmão Grelhado" },
              { url: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&q=80&w=400&h=500", label: "Prato Vegetariano" }
            ].map((img, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative rounded-3xl overflow-hidden aspect-[4/5] shadow-lg"
              >
                <img 
                  src={img.url} 
                  alt={img.label} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                  <p className="text-white font-bold text-sm">{img.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                quote: "O SnapCal mudou minha forma de ver a comida. É tão fácil que não sinto que estou em uma dieta.",
                author: "Mariana Silva",
                role: "Perdeu 12kg",
                img: "https://picsum.photos/seed/user1/100/100"
              },
              {
                quote: "A precisão da IA é impressionante. Identifica até os temperos e sugere dicas reais.",
                author: "Ricardo Santos",
                role: "Atleta Amador",
                img: "https://picsum.photos/seed/user2/100/100"
              },
              {
                quote: "Finalmente um app que não me faz perder tempo digitando gramas e porções.",
                author: "Ana Costa",
                role: "Mãe e Executiva",
                img: "https://picsum.photos/seed/user3/100/100"
              }
            ].map((t, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 rounded-3xl bg-zinc-50 border border-zinc-100 space-y-6"
              >
                <div className="flex text-yellow-500">
                  {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-zinc-700 italic leading-relaxed">"{t.quote}"</p>
                <div className="flex items-center gap-4">
                  <img src={t.img} className="w-12 h-12 rounded-full" alt={t.author} referrerPolicy="no-referrer" />
                  <div>
                    <p className="font-bold text-zinc-900">{t.author}</p>
                    <p className="text-xs text-zinc-400 font-medium uppercase tracking-widest">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-32 bg-zinc-50">
        <div className="max-w-3xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-bold tracking-tight text-zinc-900">Perguntas Frequentes</h2>
            <p className="text-zinc-500">Tudo o que você precisa saber sobre o SnapCal.</p>
          </div>

          <div className="space-y-4">
            {[
              { q: "O SnapCal é gratuito?", a: "Sim! O SnapCal oferece uma versão gratuita completa para análise de refeições e acompanhamento de metas." },
              { q: "Quão precisa é a análise da IA?", a: "Nossa IA é treinada com milhões de imagens de alimentos e fornece estimativas altamente precisas, mas sempre recomendamos usar como guia nutricional." },
              { q: "Meus dados estão seguros?", a: "Sim, utilizamos a infraestrutura do Google Firebase para garantir que seus dados sejam privados e protegidos por criptografia." }
            ].map((faq, i) => (
              <details key={i} className="group bg-white rounded-2xl border border-zinc-100 p-6 [&_summary::-webkit-details-marker]:hidden cursor-pointer">
                <summary className="flex items-center justify-between gap-4">
                  <h3 className="text-lg font-bold text-zinc-900">{faq.q}</h3>
                  <ChevronRight className="w-5 h-5 text-zinc-400 group-open:rotate-90 transition-transform" />
                </summary>
                <p className="mt-4 text-zinc-500 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-zinc-900 rounded-[64px] p-12 md:p-24 text-center space-y-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-600/20 blur-[120px] rounded-full" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-600/20 blur-[120px] rounded-full" />
            
            <div className="relative z-10 space-y-6 max-w-3xl mx-auto">
              <h2 className="text-4xl md:text-6xl font-bold text-white leading-tight">
                Pronto para transformar sua relação com a comida?
              </h2>
              <p className="text-zinc-400 text-lg">
                Junte-se a milhares de pessoas que estão alcançando seus objetivos de saúde com o SnapCal.
              </p>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row justify-center gap-6">
              <button 
                onClick={onStart}
                className="bg-brand-600 text-white px-12 py-6 rounded-2xl text-xl font-bold shadow-2xl shadow-brand-600/40 hover:bg-brand-700 transition-all active:scale-95"
              >
                Começar agora - É Grátis
              </button>
              {!isLoggedIn && (
                <button 
                  onClick={onLogin}
                  className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-12 py-6 rounded-2xl text-xl font-bold hover:bg-white/20 transition-all active:scale-95"
                >
                  Entrar com Google
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Snap<span className="text-brand-600">Cal</span>
            </span>
          </div>

          <p className="text-zinc-400 text-sm">
            © 2026 SnapCal. Todos os direitos reservados. Feito com ❤️ para sua saúde.
          </p>

          <div className="flex gap-8 text-sm font-medium text-zinc-400">
            <button onClick={() => onViewChange('privacy')} className="hover:text-zinc-900 transition-colors">Privacidade</button>
            <button onClick={() => onViewChange('terms')} className="hover:text-zinc-900 transition-colors">Termos</button>
            <button onClick={() => onViewChange('contact')} className="hover:text-zinc-900 transition-colors">Contato</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

const Flame = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </svg>
);
