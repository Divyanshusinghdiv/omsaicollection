import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Lock, User, Eye, EyeOff, Home } from "lucide-react";
import { Link } from "wouter";
import { useAdminAuth } from "@/hooks/use-admin-auth";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  
  const { login, isLoggingIn, isAuthenticated } = useAdminAuth();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      setLocation("/admin");
    }
  }, [isAuthenticated, setLocation]);

  const validateForm = () => {
    const newErrors: { username?: string; password?: string } = {};
    
    if (!credentials.username.trim()) {
      newErrors.username = "Username is required";
    }
    
    if (!credentials.password) {
      newErrors.password = "Password is required";
    } else if (credentials.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      login(credentials);
    }
  };

  const handleInputChange = (field: "username" | "password", value: string) => {
    setCredentials(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{background: 'linear-gradient(135deg, hsl(55, 100%, 95%) 0%, hsl(55, 80%, 98%) 100%)'}}>
      <Card className="w-full max-w-md shadow-lg border-0" style={{backgroundColor: 'white', boxShadow: '0 10px 25px rgba(0,0,0,0.1)'}}>
        <CardHeader className="space-y-2 text-center pb-6">
          <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{backgroundColor: 'hsl(55, 100%, 90%)'}}>
            <Lock className="w-8 h-8" style={{color: 'hsl(0, 84%, 55%)'}} />
          </div>
          <CardTitle className="text-2xl font-bold font-['Poppins']" style={{color: '#f9bb26'}}>
            Om Sai Collection
          </CardTitle>
          <CardDescription className="text-base font-medium text-gray-600">
            Admin Panel Access
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <Alert className="border-yellow-200 bg-yellow-50">
            <AlertDescription className="text-sm text-yellow-800">
              Enter your admin credentials to access the product management system
            </AlertDescription>
          </Alert>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-medium text-gray-700">
                Username
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={credentials.username}
                  onChange={(e) => handleInputChange("username", e.target.value)}
                  className={`pl-10 h-11 ${errors.username ? 'border-red-500 focus:border-red-500' : ''}`}
                  disabled={isLoggingIn}
                />
              </div>
              {errors.username && (
                <p className="text-xs text-red-600 mt-1">{errors.username}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={credentials.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  className={`pl-10 pr-10 h-11 ${errors.password ? 'border-red-500 focus:border-red-500' : ''}`}
                  disabled={isLoggingIn}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  disabled={isLoggingIn}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600 mt-1">{errors.password}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-11 text-white font-medium transition-all duration-200 hover:shadow-lg"
              style={{backgroundColor: 'hsl(0, 84%, 55%)', border: 'none'}}
              disabled={isLoggingIn}
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing In...
                </>
              ) : (
                "Sign In to Admin Panel"
              )}
            </Button>
          </form>

          <div className="text-center pt-4">
            <p className="text-xs text-gray-500">
              Secure admin access for Om Sai Collection product management
            </p>
          </div>

          <div className="pt-2">
            <Link href="/">
              <Button
                variant="outline"
                className="w-full h-10 font-medium border-[#8b6914] text-[#8b6914] hover:bg-[#8b6914] hover:text-white"
                data-testid="button-back-to-home"
              >
                <Home className="w-4 h-4 mr-2" />
                Back to Website
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}