import { AppUpgradeFunctions } from './AppUpgradeFunctions';

// Registry the generated app resolves custom functions from.
// Keys are "<Class>.<method>" and MUST match the extension function names the app was built with.
export const CustomFunctionRegistry: Record<string, (input: any) => Promise<any>> = {
  'AppUpgradeFunctions.checkForceUpgrade': AppUpgradeFunctions.checkForceUpgrade,
  'AppUpgradeFunctions.openStore': AppUpgradeFunctions.openStore,
};

export async function executeCustomFunction(
  functionName: string,
  input: any
): Promise<any> {
  const fn = CustomFunctionRegistry[functionName];
  if (!fn) throw new Error(`Custom function not found: ${functionName}`);
  return fn(input);
}
