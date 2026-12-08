import { RegisterForm } from "@/features/auth";

export function RegisterPage({ onLogin }) {
  return <RegisterForm onRegister={onLogin} />;
}
