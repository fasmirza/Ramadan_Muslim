
export class QuranInfo {
    verses: Verses;
    chapters: Chapters[];
    sajdas: Sajdas;
    juzs: Juzs;

}

class Verses {
    count: Number;
}

class Chapters {
    arabicname: String;
    chapter: Number;
    englishname: String;
    name: String;
    revelation: String;
}

class Sajdas {
    count: Number;
    references: References[];
}

class References {
    chapter: Number;
    obligatory: Boolean;
    recommended: Boolean;
    sajda: Number;
    verse: Number;
}

class Juzs {
    count: Number;
    references: ReferencesJuz[];
}

class ReferencesJuz {
    end: End; 
    juz: Number;
    start: Start;
}

class Start {
    chapter: Number;
    verse: Number;
}

class End {
    chapter: Number;
    verse: Number;
}

