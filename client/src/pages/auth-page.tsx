import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { insertUserSchema, resetPasswordRequestSchema, resetPasswordSchema } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Mail, Lock, User, LoaderCircle, ArrowRight, Eye, EyeOff } from "lucide-react";

type AuthTab = "login" | "register" | "forgot-password" | "reset-password";

// Extend the schemas with additional validation
const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const registerSchema = insertUserSchema.extend({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  email: z.string().email("Please enter a valid email"),
  confirmPassword: z.string().min(8, "Password must be at least 8 characters"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const forgotPasswordSchema = resetPasswordRequestSchema;

const resetPasswordSchema2 = resetPasswordSchema.extend({
  confirmPassword: z.string().min(8, "Password must be at least 8 characters"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { user, loginMutation, registerMutation, forgotPasswordMutation, resetPasswordMutation } = useAuth();
  const [activeTab, setActiveTab] = useState<AuthTab>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const { toast } = useToast();
  
  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      setLocation("/");
    }
  }, [user, setLocation]);
  
  // Check for reset token in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (token) {
      setResetToken(token);
      setActiveTab("reset-password");
    }
  }, []);

  // Login form handling
  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  // Register form handling
  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
      email: "",
      confirmPassword: "",
      language: "en",
      role: "USER",
    },
  });

  // Forgot password form handling
  const forgotPasswordForm = useForm<z.infer<typeof forgotPasswordSchema>>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  // Reset password form handling
  const resetPasswordForm = useForm<z.infer<typeof resetPasswordSchema2>>({
    resolver: zodResolver(resetPasswordSchema2),
    defaultValues: {
      token: resetToken || "",
      password: "",
      confirmPassword: "",
    },
  });

  // Update token in reset password form when it changes
  useEffect(() => {
    if (resetToken) {
      resetPasswordForm.setValue("token", resetToken);
    }
  }, [resetToken, resetPasswordForm]);

  // Form submission handlers
  const onLoginSubmit = (data: z.infer<typeof loginSchema>) => {
    loginMutation.mutate(data);
  };

  const onRegisterSubmit = (data: z.infer<typeof registerSchema>) => {
    // Remove confirmPassword as it's not in the API schema
    const { confirmPassword, ...userData } = data;
    registerMutation.mutate(userData);
  };

  const onForgotPasswordSubmit = (data: z.infer<typeof forgotPasswordSchema>) => {
    forgotPasswordMutation.mutate(data, {
      onSuccess: (response) => {
        // In development, we may get a resetToken directly
        if (response.resetToken) {
          setResetToken(response.resetToken);
          setActiveTab("reset-password");
          toast({
            title: "Development Mode",
            description: "Reset token received. You can now reset your password.",
          });
        }
      },
    });
  };

  const onResetPasswordSubmit = (data: z.infer<typeof resetPasswordSchema2>) => {
    // Remove confirmPassword as it's not in the API schema
    const { confirmPassword, ...resetData } = data;
    resetPasswordMutation.mutate(resetData);
  };

  // Don't render anything if user is already logged in (redirect happens in useEffect)
  if (user) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row pt-16">
      {/* Left column - Auth forms */}
      <div className="flex-1 flex items-center justify-center p-4 lg:p-8">
        <Card className="w-full max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">
              {activeTab === "login" && "Sign In"}
              {activeTab === "register" && "Create Account"}
              {activeTab === "forgot-password" && "Forgot Password"}
              {activeTab === "reset-password" && "Reset Password"}
            </CardTitle>
            <CardDescription className="text-center">
              {activeTab === "login" && "Access your transit account"}
              {activeTab === "register" && "Join the transit revolution"}
              {activeTab === "forgot-password" && "We'll send you a reset link"}
              {activeTab === "reset-password" && "Create a new password"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as AuthTab)}>
              <TabsList className="grid grid-cols-2 mb-4">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>
              
              {/* Login Form */}
              <TabsContent value="login">
                <Form {...loginForm}>
                  <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                    <FormField
                      control={loginForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input placeholder="your_username" className="pl-9" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input
                                type={showPassword ? "text" : "password"}
                                placeholder="********"
                                className="pl-9 pr-9"
                                {...field}
                              />
                              <button
                                type="button"
                                className="absolute right-3 top-3 text-muted-foreground"
                                onClick={() => setShowPassword(!showPassword)}
                              >
                                {showPassword ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={loginMutation.isPending}
                    >
                      {loginMutation.isPending && (
                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Sign In
                    </Button>
                  </form>
                </Form>
                <Button
                  variant="link"
                  className="w-full mt-2 text-sm"
                  onClick={() => setActiveTab("forgot-password")}
                >
                  Forgot password?
                </Button>
              </TabsContent>
              
              {/* Register Form */}
              <TabsContent value="register">
                <Form {...registerForm}>
                  <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                    <FormField
                      control={registerForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input placeholder="your_username" className="pl-9" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={registerForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input
                                type="email"
                                placeholder="your.email@example.com"
                                className="pl-9"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={registerForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input
                                type={showPassword ? "text" : "password"}
                                placeholder="********"
                                className="pl-9 pr-9"
                                {...field}
                              />
                              <button
                                type="button"
                                className="absolute right-3 top-3 text-muted-foreground"
                                onClick={() => setShowPassword(!showPassword)}
                              >
                                {showPassword ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={registerForm.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirm Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input
                                type={showPassword ? "text" : "password"}
                                placeholder="********"
                                className="pl-9"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={registerMutation.isPending}
                    >
                      {registerMutation.isPending && (
                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Create Account
                    </Button>
                  </form>
                </Form>
              </TabsContent>
              
              {/* Forgot Password Form */}
              <TabsContent value="forgot-password">
                <Form {...forgotPasswordForm}>
                  <form onSubmit={forgotPasswordForm.handleSubmit(onForgotPasswordSubmit)} className="space-y-4">
                    <FormField
                      control={forgotPasswordForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input
                                type="email"
                                placeholder="your.email@example.com"
                                className="pl-9"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={forgotPasswordMutation.isPending}
                    >
                      {forgotPasswordMutation.isPending && (
                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Send Reset Link
                    </Button>
                  </form>
                </Form>
                <Button
                  variant="link"
                  className="w-full mt-2 text-sm"
                  onClick={() => setActiveTab("login")}
                >
                  Back to login
                </Button>
              </TabsContent>
              
              {/* Reset Password Form */}
              <TabsContent value="reset-password">
                {resetToken ? (
                  <Form {...resetPasswordForm}>
                    <form onSubmit={resetPasswordForm.handleSubmit(onResetPasswordSubmit)} className="space-y-4">
                      <FormField
                        control={resetPasswordForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>New Password</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                  type={showPassword ? "text" : "password"}
                                  placeholder="********"
                                  className="pl-9 pr-9"
                                  {...field}
                                />
                                <button
                                  type="button"
                                  className="absolute right-3 top-3 text-muted-foreground"
                                  onClick={() => setShowPassword(!showPassword)}
                                >
                                  {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                  ) : (
                                    <Eye className="h-4 w-4" />
                                  )}
                                </button>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={resetPasswordForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirm New Password</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                  type={showPassword ? "text" : "password"}
                                  placeholder="********"
                                  className="pl-9"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={resetPasswordMutation.isPending}
                      >
                        {resetPasswordMutation.isPending && (
                          <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Reset Password
                      </Button>
                    </form>
                  </Form>
                ) : (
                  <Alert>
                    <AlertDescription>
                      No reset token found. Please request a password reset from the forgot password page.
                    </AlertDescription>
                    <Button
                      variant="outline"
                      className="w-full mt-4"
                      onClick={() => setActiveTab("forgot-password")}
                    >
                      Go to Forgot Password
                    </Button>
                  </Alert>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter>
            <p className="text-sm text-center w-full text-muted-foreground">
              By continuing, you agree to our Terms of Service and Privacy Policy
            </p>
          </CardFooter>
        </Card>
      </div>
      
      {/* Right column - Hero/Intro section */}
      <div className="flex-1 bg-primary/5 p-8 flex flex-col justify-center items-center">
        <div className="max-w-md mx-auto">
          <div className="text-center lg:text-left mb-8">
            <h1 className="text-4xl font-bold mb-4">Welcome to TransitBD</h1>
            <p className="text-lg mb-6">
              Your all-in-one solution for seamless urban mobility in Bangladesh.
            </p>
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-2">
                <div className="bg-primary/10 p-2 rounded-full">
                  <ArrowRight className="h-5 w-5 text-primary" />
                </div>
                <p className="flex-1 text-sm">Intelligent AI-powered route planning optimized for your needs</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="bg-primary/10 p-2 rounded-full">
                  <ArrowRight className="h-5 w-5 text-primary" />
                </div>
                <p className="flex-1 text-sm">Seamless fare payments across all transportation modes</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="bg-primary/10 p-2 rounded-full">
                  <ArrowRight className="h-5 w-5 text-primary" />
                </div>
                <p className="flex-1 text-sm">Real-time vehicle tracking and arrival predictions</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="bg-primary/10 p-2 rounded-full">
                  <ArrowRight className="h-5 w-5 text-primary" />
                </div>
                <p className="flex-1 text-sm">Bilingual support in Bengali and English</p>
              </div>
            </div>
          </div>
          <Separator className="my-6" />
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Join thousands of commuters who have revolutionized their daily travel
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}