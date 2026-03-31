import React, { useState } from "react";
import {
  X,
  Mail,
  Phone,
  Lock,
  Facebook,
  ArrowRight,
} from "lucide-react";

const GoogleIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden>
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);
import toast from "react-hot-toast";
import { GoogleLogin } from "@react-oauth/google";
import api, { loginWithGoogle, loginWithFacebook } from "../lib/api";
import { loadFacebookSDK } from "../lib/facebookSDK";
import { useAuth } from "../context/AuthContext";
import { REGISTER_ROLES } from "../utils/roleLabels";

const hasGoogleClientId = !!import.meta.env.VITE_GOOGLE_CLIENT_ID;
const hasFacebookAppId = !!import.meta.env.VITE_FACEBOOK_APP_ID;

const AuthModal = ({ isOpen, onClose }) => {
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [authMethod, setAuthMethod] = useState(null);
  const [showForgotForm, setShowForgotForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleGoogleSuccess = async (credentialResponse) => {
    const idToken = credentialResponse?.credential;
    if (!idToken) {
      setError("Não foi possível obter os dados do Google.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await loginWithGoogle(idToken);
      const { token, user, refreshToken } = res.data;
      login(token, user, refreshToken);
      toast.success("Login realizado com sucesso!");
      onClose();
    } catch (err) {
      const msg =
        err.response?.status === 501
          ? "Login com Google não está configurado no servidor."
          : err.response?.data?.message || "Erro ao conectar com Google.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleFacebookClick = async () => {
    if (!hasFacebookAppId) {
      toast.error("Login com Facebook não configurado.");
      return;
    }
    setLoading(true);
    setError("");
    const clearLoading = () => setLoading(false);
    const timeoutId = setTimeout(() => {
      clearLoading();
      setError("Tempo esgotado ou popup bloqueado. Tente de novo ou use e-mail.");
    }, 90_000);
    try {
      const FB = await loadFacebookSDK(import.meta.env.VITE_FACEBOOK_APP_ID);
      FB.login(
        (response) => {
          clearTimeout(timeoutId);
          if (!response.authResponse?.accessToken) {
            const msg =
              response.status === "unknown"
                ? "Login cancelado ou janela fechada."
                : "Você precisa autorizar e-mail e perfil para continuar.";
            setError(msg);
            setLoading(false);
            return;
          }
          (async () => {
            try {
              const res = await loginWithFacebook(response.authResponse.accessToken);
              const { token, user, refreshToken } = res.data;
              login(token, user, refreshToken);
              toast.success("Login realizado com sucesso!");
              onClose();
            } catch (err) {
              setError(
                err.response?.status === 501
                  ? "Login com Facebook não está configurado no servidor."
                  : err.response?.data?.message || "Erro ao conectar com Facebook."
              );
            } finally {
              setLoading(false);
            }
          })();
        },
        { scope: "email,public_profile" }
      );
    } catch (err) {
      clearTimeout(timeoutId);
      const msg =
        err?.message ||
        (err?.response?.data?.message ? String(err.response.data.message) : null) ||
        "Falha ao carregar o Facebook. Tente novamente.";
      setError(msg);
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setError("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", { email, password });
      const { token, user, refreshToken } = response.data;

      login(token, user, refreshToken);
      onClose();
    } catch (err) {
      const msg =
        err.response?.status === 429
          ? err.response?.data?.message || "Muitas tentativas. Aguarde alguns minutos e tente novamente."
          : err.response?.data?.message || "Erro ao fazer login";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setSuccessMessage("");
    if (!email?.trim()) {
      setError("Informe seu e-mail.");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      setSuccessMessage(
        "Se existir uma conta com este e-mail, você receberá instruções para redefinir sua senha em alguns minutos."
      );
      setError("");
    } catch (err) {
      const msg =
        err.response?.status === 429
          ? err.response?.data?.message || "Muitas tentativas. Aguarde 1 hora e tente novamente."
          : err.response?.data?.message || "Erro ao enviar. Tente novamente.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setError("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const res = await api.post("/auth/register", {
        name,
        email,
        password,
        phone,
        role,
      });

      const approvalPending = res.data?.approvalPending === true;
      const roleLabel = role === "store_owner" ? "Lojista" : role === "delivery_person" ? "Entregador" : "";
      if (approvalPending && roleLabel) {
        setSuccessMessage(
          `Conta criada! Sua solicitação para ser ${roleLabel} foi enviada para análise. Você será notificado quando um administrador aprovar. Por enquanto, pode usar a plataforma como cliente.`
        );
      } else {
        setSuccessMessage("Conta criada! Faça login com seu e-mail e senha.");
      }
      setError("");
      setIsLogin(true);
      setAuthMethod("email");
      setName("");
      setEmail("");
      setPassword("");
      setPhone("");
      setRole("user");
    } catch (err) {
      const msg =
        err.response?.status === 429
          ? err.response?.data?.message || "Muitas tentativas de cadastro. Aguarde alguns minutos e tente novamente."
          : err.response?.data?.message || "Erro ao cadastrar";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      <div className="relative w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors z-10"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {isLogin ? "Bem-vindo de volta!" : "Criar sua conta"}
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              {isLogin
                ? "Conecte-se para fazer seu pedido"
                : "Cadastre-se para aproveitar as melhores ofertas"}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-xl text-center">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-xl text-center">
              {successMessage}
            </div>
          )}

          {showForgotForm ? (
            <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Redefinir senha</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Informe o e-mail da sua conta. Enviaremos um link para criar uma nova senha.
              </p>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">E-mail</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    placeholder="exemplo@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 dark:bg-gray-800 border-none rounded-xl focus:ring-2 focus:ring-green-500 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={loading}
                className="w-full h-14 bg-green-600 text-white rounded-xl font-bold text-lg hover:bg-green-700 transition-all shadow-xl flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? "Enviando..." : "Enviar link"}
              </button>
              <button
                type="button"
                onClick={() => { setShowForgotForm(false); setError(""); setSuccessMessage(""); }}
                className="w-full text-sm text-gray-500 hover:text-green-600 transition-colors text-center"
              >
                Voltar ao login
              </button>
            </div>
          ) : !authMethod ? (
            <div className="space-y-3">
              {hasGoogleClientId ? (
                <div className="relative w-full h-12 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    disabled={loading}
                    className="absolute inset-0 w-full h-12 flex items-center justify-center gap-3 bg-white dark:bg-gray-100 border border-gray-300 dark:border-gray-600 rounded-xl font-semibold text-gray-900 dark:text-gray-900 hover:bg-gray-50 dark:hover:bg-gray-200 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed z-0 pointer-events-none"
                    aria-hidden
                  >
                    <GoogleIcon className="w-5 h-5 shrink-0" />
                    Continuar com Google
                  </button>
                  <div className="absolute inset-0 z-10 opacity-0 [&_div]:!w-full [&_div]:!h-full [&_div]:!min-h-full [&_iframe]:!w-full [&_iframe]:!h-full [&_iframe]:!min-h-full [&_iframe]:!rounded-xl">
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={() => setError("Falha ao conectar com Google. Tente novamente.")}
                      theme="outline"
                      size="large"
                      text="continue_with"
                      width="400"
                      shape="rectangular"
                    />
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full h-12 flex items-center justify-center gap-3 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-semibold text-gray-400 cursor-not-allowed"
                >
                  <GoogleIcon className="w-5 h-5 shrink-0 opacity-60" />
                  Google (configure VITE_GOOGLE_CLIENT_ID)
                </button>
              )}

              <button
                type="button"
                onClick={handleFacebookClick}
                disabled={!hasFacebookAppId || loading}
                className="w-full h-12 flex items-center justify-center gap-3 bg-[#1877F2] rounded-xl font-semibold text-white hover:bg-[#166fe5] transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Facebook className="w-5 h-5 fill-current" />
                {loading ? "Conectando..." : "Continuar com Facebook"}
              </button>

              <div className="relative my-6 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200 dark:border-gray-800"></div>
                </div>
                <span className="relative px-4 bg-white dark:bg-gray-900 text-sm text-gray-500">
                  ou
                </span>
              </div>

              <button
                onClick={() => setAuthMethod("email")}
                className="w-full h-12 flex items-center justify-center gap-3 bg-green-600 rounded-xl font-semibold text-white hover:bg-green-700 transition-all shadow-lg"
              >
                <Mail className="w-5 h-5" />
                Continuar com E-mail
              </button>
            </div>
          ) : (
            <form
              className="space-y-4 animate-in slide-in-from-right-4 duration-300"
              onSubmit={(e) => {
                e.preventDefault();
                if (isLogin) {
                  handleLogin();
                } else {
                  handleRegister();
                }
              }}
            >
              {!isLogin && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">
                    Nome completo
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Seu nome"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-12 pl-4 pr-4 bg-gray-50 dark:bg-gray-800 border-none rounded-xl focus:ring-2 focus:ring-green-500 text-gray-900 dark:text-white"
                      required={!isLogin}
                    />
                  </div>
                </div>
              )}

              {!isLogin && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">
                    Tipo de conta
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full h-12 pl-4 pr-4 bg-gray-50 dark:bg-gray-800 border-none rounded-xl focus:ring-2 focus:ring-green-500 text-gray-900 dark:text-white font-medium"
                  >
                    {REGISTER_ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                  {role === "delivery_person" && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                      Área do entregador em breve. Você será notificado quando estiver disponível. Por enquanto, pode usar a plataforma como cliente.
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="exemplo@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 dark:bg-gray-800 border-none rounded-xl focus:ring-2 focus:ring-green-500 text-gray-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">
                  Sua Senha <span className="text-gray-400 font-normal normal-case">(mín. 6 caracteres)</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 dark:bg-gray-800 border-none rounded-xl focus:ring-2 focus:ring-green-500 text-gray-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              {isLogin && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => { setShowForgotForm(true); setError(""); setSuccessMessage(""); }}
                    className="text-sm text-green-600 dark:text-green-400 hover:underline"
                  >
                    Esqueci a senha
                  </button>
                </div>
              )}

              {!isLogin && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">
                    Celular (opcional)
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="(31) 99999-9999"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-12 pl-12 pr-4 bg-gray-50 dark:bg-gray-800 border-none rounded-xl focus:ring-2 focus:ring-green-500 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full h-14 bg-green-600 text-white rounded-xl font-bold text-lg hover:bg-green-700 transition-all shadow-xl flex items-center justify-center gap-2 group ${
                  loading ? "opacity-70 cursor-not-allowed" : ""
                }`}
              >
                {loading ? "Carregando..." : isLogin ? "Entrar" : "Criar Conta"}
                {!loading && (
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setAuthMethod(null)}
                className="w-full text-sm text-gray-500 hover:text-green-600 transition-colors text-center mt-2"
              >
                Voltar para opções sociais
              </button>
            </form>
          )}

          {!showForgotForm && (
          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 text-center">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setAuthMethod(null);
                setError("");
                setSuccessMessage("");
              }}
              className="text-sm font-medium text-gray-600 dark:text-gray-400"
            >
              {isLogin ? (
                <>
                  Não tem uma conta?{" "}
                  <span className="text-green-600 font-bold hover:underline">
                    Cadastre-se
                  </span>
                </>
              ) : (
                <>
                  Já possui uma conta?{" "}
                  <span className="text-green-600 font-bold hover:underline">
                    Faça login
                  </span>
                </>
              )}
            </button>
          </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;