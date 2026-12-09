export class Chapters {
    id: number;
    bismillah_pre: boolean;
    revelation_order: number;
    revelation_place: string;
    name_complex: string;
    name_arabic: string;
    verses_count: number;
    pages: [number];
    name_simple: string;
    translated_name: TranslatedName;
    }
    
    class TranslatedName {
        language_name: string;
        name: string;
    }
    
    export interface RootObjectQuranChapters {
        chapters: Chapters;
    }


    export class Translations {
        chapter: Number;
        verse: Number;
        text: String;
    }

    export interface RootTranslations {
        chapter: Translations[]
    }


    export class VerseTranslate {
        chapter: Number;
        verse: Number;
        text: String;
    }


    export interface RootObjectJuz {
        juzs: Juzs[];
    }

    export class Juzs {
        chapter: Number;
        verse: Number;
        text: String;
    }
