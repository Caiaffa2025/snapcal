import React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Shield, FileText, MessageCircle } from 'lucide-react';

interface LegalPageProps {
  onBack: () => void;
  title: string;
  content: React.ReactNode;
  icon: React.ReactNode;
}

const LegalPage: React.FC<LegalPageProps> = ({ onBack, title, content, icon }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen bg-white flex flex-col"
    >
      <header className="p-6 flex items-center gap-4 border-b border-zinc-100">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-zinc-100 rounded-full transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-zinc-600" />
        </button>
        <div className="flex items-center gap-2">
          {icon}
          <h1 className="text-xl font-bold text-zinc-900">{title}</h1>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8 prose prose-zinc max-w-none">
        {content}
      </div>
    </motion.div>
  );
};

export const TermsPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  return (
    <LegalPage 
      onBack={onBack}
      title="Termos de Uso"
      icon={<FileText className="w-5 h-5 text-brand-600" />}
      content={
        <div className="space-y-6 text-zinc-600">
          <section>
            <h2 className="text-lg font-bold text-zinc-900 mb-2">1. Aceitação dos Termos</h2>
            <p>Ao acessar e usar o SnapCal, você concorda em cumprir estes Termos de Uso. Se você não concordar com qualquer parte destes termos, não poderá usar o aplicativo.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-zinc-900 mb-2">2. Uso do Serviço</h2>
            <p>O SnapCal é uma ferramenta de análise nutricional baseada em inteligência artificial. As informações fornecidas são estimativas e não substituem o aconselhamento profissional de um nutricionista ou médico.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-zinc-900 mb-2">3. Responsabilidade do Usuário</h2>
            <p>Você é responsável por manter a segurança de sua conta e por todas as atividades que ocorram nela. Você concorda em não usar o serviço para qualquer finalidade ilegal ou não autorizada.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-zinc-900 mb-2">4. Propriedade Intelectual</h2>
            <p>Todo o conteúdo, design e tecnologia do SnapCal são de propriedade exclusiva de seus criadores e protegidos por leis de direitos autorais.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-zinc-900 mb-2">5. Alterações nos Termos</h2>
            <p>Reservamo-nos o direito de modificar estes termos a qualquer momento. O uso continuado do aplicativo após tais alterações constitui sua aceitação dos novos termos.</p>
          </section>
        </div>
      }
    />
  );
};

export const PrivacyPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  return (
    <LegalPage 
      onBack={onBack}
      title="Política de Privacidade"
      icon={<Shield className="w-5 h-5 text-brand-600" />}
      content={
        <div className="space-y-6 text-zinc-600">
          <section>
            <h2 className="text-lg font-bold text-zinc-900 mb-2">1. Coleta de Dados</h2>
            <p>Coletamos informações que você nos fornece diretamente, como seu nome e e-mail ao fazer login com o Google, além das fotos de refeições que você envia para análise.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-zinc-900 mb-2">2. Uso das Informações</h2>
            <p>Usamos seus dados para fornecer e melhorar o serviço SnapCal, personalizar sua experiência e processar as análises nutricionais via IA.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-zinc-900 mb-2">3. Compartilhamento de Dados</h2>
            <p>Não vendemos seus dados pessoais. As imagens enviadas são processadas pela API do Google Gemini para fins de análise nutricional.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-zinc-900 mb-2">4. Segurança</h2>
            <p>Implementamos medidas de segurança para proteger suas informações contra acesso não autorizado ou alteração.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-zinc-900 mb-2">5. Seus Direitos</h2>
            <p>Você tem o direito de acessar, corrigir ou excluir seus dados pessoais a qualquer momento através das configurações do aplicativo ou entrando em contato conosco.</p>
          </section>
        </div>
      }
    />
  );
};

export const ContactPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const whatsappNumber = "5511984937529";
  const message = encodeURIComponent("Olá! Gostaria de falar sobre o SnapCal.");
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${message}`;

  return (
    <LegalPage 
      onBack={onBack}
      title="Contato"
      icon={<MessageCircle className="w-5 h-5 text-brand-600" />}
      content={
        <div className="space-y-8 text-center py-12">
          <div className="w-24 h-24 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <MessageCircle className="w-12 h-12 text-brand-600" />
          </div>
          
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-zinc-900 font-sans">Fale Conosco</h2>
            <p className="text-zinc-500 max-w-xs mx-auto font-sans">
              Tem alguma dúvida, sugestão ou precisa de suporte? Estamos prontos para te ajudar via WhatsApp.
            </p>
          </div>

          <div className="flex justify-center">
            <a 
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-[#25D366] text-white px-8 py-4 rounded-2xl font-bold shadow-xl hover:bg-[#128C7E] transition-all active:scale-95 no-underline font-sans"
            >
              <MessageCircle className="w-6 h-6" />
              Chamar no WhatsApp
            </a>
          </div>

          <div className="pt-8 border-t border-zinc-100">
            <p className="text-xs text-zinc-400 uppercase tracking-widest font-bold font-sans">Atendimento</p>
            <p className="text-sm text-zinc-600 mt-1 font-sans">Segunda a Sexta, das 9h às 18h</p>
          </div>
        </div>
      }
    />
  );
};
