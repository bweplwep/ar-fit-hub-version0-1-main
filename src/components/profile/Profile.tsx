import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { LogOut, Save, Bell, Moon, Settings, Lock, Globe, UserCircle, Ruler, Weight, CreditCard } from "lucide-react";
import { useTheme } from "../theme/ThemeProvider";
import { t } from "@/utils/languageUtils";
import SubscriptionOptions from "./SubscriptionOptions";
import Statistics from "./Statistics";
import { getCurrentUser, updateUserData, logoutUser, UserData } from "@/utils/userUtils";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, db } from "@/utils/firebase";
import { doc, getDoc } from "firebase/firestore";

const Profile = () => {
  const navigate = useNavigate();
  const { theme, setTheme, language, setLanguage } = useTheme();
  const [user, setUser] = useState<UserData | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [height, setHeight] = useState<number>(0);
  const [weight, setWeight] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
      try {
        if (firebaseUser) {
          const uid = firebaseUser.uid;
          const email = firebaseUser.email || "";
          console.log("Profile.tsx - Firebase user detected with UID:", uid);

          const userRef = doc(db, "users", uid);
          const userDoc = await getDoc(userRef);

          if (userDoc.exists()) {
            const userData = userDoc.data() as UserData;
            const loggedInUser = { ...userData, id: uid, email, loggedIn: true };
            setUser(loggedInUser);
            setName(loggedInUser.name || "");
            setEmail(loggedInUser.email || "");
            setHeight(loggedInUser.height || 170);
            setWeight(loggedInUser.weight || 70);
            console.log("Profile.tsx - User data loaded:", loggedInUser);
          } else {
            console.log("Profile.tsx - User document not found in Firestore");
            navigate("/");
          }
        } else {
          console.log("Profile.tsx - No Firebase user detected");
          navigate("/");
        }
      } catch (error) {
        console.error("Profile.tsx - Error loading user data:", error);
        toast.error(t("errorLoadingData", language));
        navigate("/");
      } finally {
        setIsLoading(false);
      }
    }, (error) => {
      console.error("Profile.tsx - Error in onAuthStateChanged:", error);
      toast.error(t("errorLoadingData", language));
      navigate("/");
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [navigate, language]);

  const handleLogout = async () => {
    try {
      await logoutUser();
      toast.success(t("loggedOut", language));
      navigate("/");
    } catch (error) {
      console.error("Error logging out:", error);
      toast.error(t("logoutFailed", language));
    }
  };

  const handleSaveProfile = async () => {
    if (user) {
      const updatedFields = {
        name,
        email,
        height,
        weight,
      };

      try {
        const updatedUser = await updateUserData(user.id, updatedFields);
        if (updatedUser) {
          setUser(updatedUser);
          toast.success(t("profileUpdated", language));
        } else {
          toast.error(t("updateFailed", language));
        }
      } catch (error) {
        console.error("Error updating profile:", error);
        toast.error(t("updateFailed", language));
      }
    }
  };

  const handleSubscriptionChange = async () => {
    // Refresh user data after subscription change
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
  };

  if (isLoading) {
    return <div>{t("loading", language)}</div>;
  }

  if (!user) {
    return null; // Перенаправление уже выполнено в onAuthStateChanged
  }

  return (
    <div className="space-y-6">
      <Card className="border-6 border-arfit-purple/60 shadow-[0_10px_15px_-3px_rgba(74,42,130,0.3)]">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center text-arfit-purple">{t("profileSettings", language)}</CardTitle>
          <CardDescription>{t("manageAccount", language)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-medium flex items-center">
              <UserCircle className="mr-2 h-5 w-5" />
              {t("personalInfo", language)}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t("name", language)}</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">{t("email", language)}</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="height" className="flex items-center">
                  <Ruler className="mr-2 h-4 w-4" />
                  {t("height", language)}
                </Label>
                <div className="flex">
                  <Input
                    id="height"
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value))}
                  />
                  <span className="ml-2 flex items-center">{t("cm", language)}</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight" className="flex items-center">
                  <Weight className="mr-2 h-4 w-4" />
                  {t("weight", language)}
                </Label>
                <div className="flex">
                  <Input
                    id="weight"
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                  />
                  <span className="ml-2 flex items-center">{t("kg", language)}</span>
                </div>
              </div>
            </div>
            <Button 
              onClick={handleSaveProfile}
              className="w-full mt-4"
            >
              <Save className="mr-2 h-4 w-4" />
              {t("saveChanges", language)}
            </Button>
          </div>
          
          <Separator />
          
          {/* Statistics Section */}
          <Statistics />
          
          <Separator />
          
          <div className="space-y-4">
            <h3 className="text-lg font-medium flex items-center">
              <CreditCard className="mr-2 h-5 w-5" />
              {t("subscriptions", language)}
            </h3>
            
            <SubscriptionOptions onSubscriptionChange={handleSubscriptionChange} />
          </div>
          
          <Separator />
          
          <div className="space-y-4">
            <h3 className="text-lg font-medium flex items-center">
              <Settings className="mr-2 h-5 w-5" />
              {t("preferences", language)}
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notifications" className="flex items-center">
                    <Bell className="mr-2 h-4 w-4" />
                    {t("notifications", language)}
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    {t("notificationsDesc", language)}
                  </p>
                </div>
                <Switch
                  id="notifications"
                  checked={notificationsEnabled}
                  onCheckedChange={setNotificationsEnabled}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="darkMode" className="flex items-center">
                    <Moon className="mr-2 h-4 w-4" />
                    {t("darkMode", language)}
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    {t("darkModeDesc", language)}
                  </p>
                </div>
                <Switch
                  id="darkMode"
                  checked={theme === "dark"}
                  onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="language" className="flex items-center">
                    <Globe className="mr-2 h-4 w-4" />
                    {t("language", language)}
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    {t("languageDesc", language)}
                  </p>
                </div>
                <Select
                  value={language}
                  onValueChange={(value: "en" | "ru") => setLanguage(value)}
                >
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder={t("language", language)} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">{t("english", language)}</SelectItem>
                    <SelectItem value="ru">{t("russian", language)}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          <Separator />
          
          <div className="space-y-4">
            <h3 className="text-lg font-medium flex items-center">
              <Lock className="mr-2 h-5 w-5" />
              {t("account", language)}
            </h3>
            <Button 
              variant="destructive" 
              onClick={handleLogout}
              className="w-full bg-red-500 hover:bg-red-600"
            >
              <LogOut className="mr-2 h-4 w-4" />
              {t("logOut", language)}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;