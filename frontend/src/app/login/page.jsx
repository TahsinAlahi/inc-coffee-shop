import { AuthForm } from "@/components/auth-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export default function LoginPage() {
 return (
  <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-16">
   <Card>
    <CardHeader>
     <CardTitle className="text-xl">Welcome back</CardTitle>
    </CardHeader>
    <CardContent>
     <AuthForm mode="login" />
    </CardContent>
   </Card>
  </div>
 );
}
