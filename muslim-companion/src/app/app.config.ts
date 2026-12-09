import { InjectionToken } from "@angular/core";
import { APP_LANGUAGES } from "./services/lang.service";

export let APP_CONFIG = new InjectionToken<AppConfig>("app.config");

export interface AppConfig {
    availableLanguages: Array<{ code: string, name: string }>;
    demoMode: boolean;
}

export const BaseAppConfig: AppConfig = {
    availableLanguages: APP_LANGUAGES.map(l => ({ code: l.code, name: l.name })),
    demoMode: false
};
