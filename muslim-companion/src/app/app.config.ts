import { InjectionToken } from "@angular/core";

export let APP_CONFIG = new InjectionToken<AppConfig>("app.config");

export interface AppConfig {
    availableLanguages: Array<{ code: string, name: string }>;
    demoMode: boolean;
}

export const BaseAppConfig: AppConfig = {
    availableLanguages: [{
        code: 'en',
        name: 'English'
    },
    {
        code: 'bn',
        name: 'বাংলা (Bangla)'
    },
    {
        code: 'ar',
        name: 'Arabic'
    },
    {
        code: 'ku',
        name: 'Kurdish'
    }, 
    {
        code: 'fr',
        name: 'French'
    }
],
    demoMode: false
};