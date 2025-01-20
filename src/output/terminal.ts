import chalk from "chalk";
import ora, { type Ora } from "ora";
import { formatErrorLine, formatInfoLine } from "./format";

export function createSpinner(text: string): Ora {
  return ora({ text, color: "cyan" }).start();
}

export function printInfo(message: string): void {
  process.stdout.write(`${formatInfoLine(message)}\n`);
}

export function printWarning(message: string): void {
  process.stdout.write(`${chalk.yellow("[WARN]")} ${message}\n`);
}

export function printError(message: string): void {
  process.stderr.write(`${formatErrorLine(message)}\n`);
}

export function printSuccess(message: string): void {
  process.stdout.write(`${chalk.green("[OK]")} ${message}\n`);
}
