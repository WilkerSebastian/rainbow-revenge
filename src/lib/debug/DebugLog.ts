const enum TermColor {
    RED = "\x1b[31m",
    GREEN = "\x1b[32m",
    YELLOW = "\x1b[33m",
    BLUE = "\x1b[34m"
}

export class DebugLog {

    private static log(color: TermColor, header: string, args: any[]): void {
        
        if (!import.meta.hot)
            return
        
        import.meta.hot.send('log', { color, header, args })
        
    }

    public static error(...args: any[]) {
        this.log(TermColor.RED, "[ERROR]:", args)
    }

    public static success(...args: any[]) {
        this.log(TermColor.GREEN, "[SUCCESS]:", args)
    }

    public static warn(...args: any[]) {
        this.log(TermColor.YELLOW, "[WARN]:", args)
    }

    public static info(...args: any[]) {
        this.log(TermColor.BLUE, "[INFO]:", args)
    }

}