import { useState } from 'react';
import { Bell, Languages, Globe, Phone, User, Lock, LogOut, CreditCard } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ThemeToggle } from './theme-toggle';
import { Switch } from './switch';
import { useToast } from '@/hooks/use-toast';
import { Button } from './button';
import { cn } from '@/lib/utils';

interface ProfileSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

function ProfileSection({ title, children, className }: ProfileSectionProps) {
  return (
    <div className={cn("pb-4", className)}>
      <h3 className="text-sm font-medium text-muted-foreground mb-3">{title}</h3>
      <div className="space-y-3">
        {children}
      </div>
    </div>
  );
}

interface SettingRowProps {
  icon: React.ReactNode;
  label: string;
  action: React.ReactNode;
}

function SettingRow({ icon, label, action }: SettingRowProps) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-3">
        <div className="text-muted-foreground flex items-center justify-center w-7">
          {icon}
        </div>
        <span className="text-sm font-medium">{label}</span>
      </div>
      {action}
    </div>
  );
}

interface ProfileSettingsProps {
  username?: string;
  isLoggedIn?: boolean;
  language?: string;
  darkMode?: boolean;
  notifications?: boolean;
  onLanguageChange?: () => void;
  onDarkModeToggle?: (enabled: boolean) => void;
  onNotificationsToggle?: (enabled: boolean) => void;
  onLogin?: () => void;
  onLogout?: () => void;
  accountDescription?: string;
  preferencesDescription?: string;
}

export function ProfileSettings({
  username,
  isLoggedIn = false,
  language = 'English',
  darkMode = true,
  notifications = true,
  onLanguageChange,
  onDarkModeToggle,
  onNotificationsToggle,
  onLogin,
  onLogout,
  accountDescription,
  preferencesDescription
}: ProfileSettingsProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [notificationState, setNotificationState] = useState(notifications);

  const handleLanguageToggle = () => {
    if (onLanguageChange) {
      onLanguageChange();
    }
  };

  const handleNotificationsToggle = (checked: boolean) => {
    setNotificationState(checked);
    if (onNotificationsToggle) {
      onNotificationsToggle(checked);
    } else {
      toast({
        title: checked 
          ? t('settings.notificationsEnabled', 'Notifications enabled') 
          : t('settings.notificationsDisabled', 'Notifications disabled')
      });
    }
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <div className="space-y-6 py-2">
      <ProfileSection title={t('settings.appearance', 'Appearance')}>
        <SettingRow 
          icon={<Globe className="h-4.5 w-4.5" />}
          label={t('settings.theme', 'Theme')}
          action={<ThemeToggle variant="switch" onCheckedChange={onDarkModeToggle} />}
        />
        <SettingRow 
          icon={<Languages className="h-4.5 w-4.5" />}
          label={t('settings.language', 'Language')}
          action={
            <Button 
              variant="outline" 
              size="sm" 
              className="text-xs" 
              onClick={handleLanguageToggle}
            >
              {language}
            </Button>
          }
        />
      </ProfileSection>
      
      <ProfileSection title={t('settings.notifications', 'Notifications')}>
        <SettingRow 
          icon={<Bell className="h-4.5 w-4.5" />}
          label={t('settings.pushNotifications', 'Push Notifications')}
          action={
            <Switch
              checked={notificationState}
              onCheckedChange={handleNotificationsToggle}
            />
          }
        />
      </ProfileSection>
      
      <ProfileSection title={t('settings.account', 'Account')}>
        <SettingRow 
          icon={<User className="h-4.5 w-4.5" />}
          label={isLoggedIn ? username || t('settings.account', 'Account') : t('settings.guest', 'Guest')}
          action={
            !isLoggedIn ? (
              <Button 
                variant="outline" 
                size="sm" 
                className="text-xs" 
                onClick={onLogin}
              >
                {t('auth.login', 'Login')}
              </Button>
            ) : (
              <button className="text-xs text-primary hover:underline">
                {t('settings.edit', 'Edit')}
              </button>
            )
          }
        />
        
        {isLoggedIn && (
          <>
            <SettingRow 
              icon={<Phone className="h-4.5 w-4.5" />}
              label={t('settings.phoneNumber', 'Phone Number')}
              action={
                <button className="text-xs text-primary hover:underline">
                  {t('settings.verify', 'Verify')}
                </button>
              }
            />
            <SettingRow 
              icon={<Lock className="h-4.5 w-4.5" />}
              label={t('settings.changePassword', 'Change Password')}
              action={
                <button className="text-xs text-primary hover:underline">
                  {t('settings.update', 'Update')}
                </button>
              }
            />
            <SettingRow 
              icon={<CreditCard className="h-4.5 w-4.5" />}
              label={t('settings.paymentMethods', 'Payment Methods')}
              action={
                <button className="text-xs text-primary hover:underline">
                  {t('settings.manage', 'Manage')}
                </button>
              }
            />
          </>
        )}
      </ProfileSection>
      
      {isLoggedIn && (
        <Button 
          variant="destructive" 
          className="w-full flex items-center justify-center gap-2 py-3 mt-6"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          <span className="text-sm font-medium">{t('settings.logout', 'Logout')}</span>
        </Button>
      )}
    </div>
  );
}