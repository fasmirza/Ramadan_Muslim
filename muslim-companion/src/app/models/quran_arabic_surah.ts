export class QuranArabicSurah {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    numberOfAyahs: number;
    revelationType: string;  
}


export interface RootObjectQuranArabic {
    data: QuranArabicSurah;
}