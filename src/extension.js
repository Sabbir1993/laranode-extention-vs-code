const vscode = require('vscode');
const path = require('path');
const fs = require('fs');

/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
    console.log('LaraNode extension is now active!');

    // Command: Artisan Serve
    const serveCommand = vscode.commands.registerCommand('laranode.artisan.serve', () => {
        const terminal = vscode.window.createTerminal('LaraNode Artisan');
        terminal.show();
        terminal.sendText('node artisan serve');
    });

    // Command: Artisan Make Controller
    const makeController = vscode.commands.registerCommand('laranode.artisan.make.controller', async () => {
        const name = await vscode.window.showInputBox({ prompt: 'Enter Controller Name (e.g. UserController)' });
        if (name) {
            const terminal = vscode.window.createTerminal('LaraNode Artisan');
            terminal.show();
            terminal.sendText(`node artisan make:controller ${name}`);
        }
    });

    // Command: Artisan Make Model
    const makeModel = vscode.commands.registerCommand('laranode.artisan.make.model', async () => {
        const name = await vscode.window.showInputBox({ prompt: 'Enter Model Name (e.g. User)' });
        if (name) {
            const terminal = vscode.window.createTerminal('LaraNode Artisan');
            terminal.show();
            terminal.sendText(`node artisan make:model ${name}`);
        }
    });

    // Command: Artisan Make Middleware
    const makeMiddleware = vscode.commands.registerCommand('laranode.artisan.make.middleware', async () => {
        const name = await vscode.window.showInputBox({ prompt: 'Enter Middleware Name (e.g. Authenticate)' });
        if (name) {
            const terminal = vscode.window.createTerminal('LaraNode Artisan');
            terminal.show();
            terminal.sendText(`node artisan make:middleware ${name}`);
        }
    });

    // Command: Artisan Make Migration
    const makeMigration = vscode.commands.registerCommand('laranode.artisan.make.migration', async () => {
        const name = await vscode.window.showInputBox({ prompt: 'Enter Migration Name (e.g. create_users_table)' });
        if (name) {
            const terminal = vscode.window.createTerminal('LaraNode Artisan');
            terminal.show();
            terminal.sendText(`node artisan make:migration ${name}`);
        }
    });

    // Definition Provider for LaraNode specific patterns
    const definitionProvider = vscode.languages.registerDefinitionProvider('javascript', {
        provideDefinition(document, position, token) {
            const line = document.lineAt(position.line).text;
            const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri);
            if (!workspaceFolder) return null;

            const rootPath = workspaceFolder.uri.fsPath;

            // 1. Resolve use('...')
            const useRegex = /use\(['"](.+?)['"]\)/g;
            let match;
            while ((match = useRegex.exec(line)) !== null) {
                const range = new vscode.Range(position.line, match.index, position.line, match.index + match[0].length);
                if (range.contains(position)) {
                    const modulePath = match[1];
                    let resolvedPath = '';

                    if (modulePath.startsWith('laranode/')) {
                        resolvedPath = path.join(rootPath, 'vendor/laranode/framework/src', modulePath.substring(9));
                    } else if (modulePath.startsWith('App/')) {
                        resolvedPath = path.join(rootPath, 'app', modulePath.substring(4));
                    } else {
                        resolvedPath = path.join(rootPath, modulePath);
                    }

                    if (!resolvedPath.endsWith('.js') && !fs.existsSync(resolvedPath)) {
                        resolvedPath += '.js';
                    }

                    if (fs.existsSync(resolvedPath)) {
                        return new vscode.Location(vscode.Uri.file(resolvedPath), new vscode.Position(0, 0));
                    }
                }
            }

            // 2. Resolve 'Controller@method' in routes
            const controllerRegex = /['"](.+?)@(.+?)['"]/g;
            while ((match = controllerRegex.exec(line)) !== null) {
                const range = new vscode.Range(position.line, match.index, position.line, match.index + match[0].length);
                if (range.contains(position)) {
                    const controllerName = match[1];
                    const methodName = match[2];
                    const atIndex = match.index + 1 + controllerName.length; // +1 for the quote
                    const resolvedPath = path.join(rootPath, 'app/Http/Controllers', `${controllerName}.js`);

                    if (fs.existsSync(resolvedPath)) {
                        const controllerUri = vscode.Uri.file(resolvedPath);
                        
                        // If cursor is on the method name (after @)
                        if (position.character > atIndex) {
                            const controllerContent = fs.readFileSync(resolvedPath, 'utf8');
                            const lines = controllerContent.split('\n');
                            // Simple regex to find the method definition
                            const methodRegex = new RegExp(`(async\\s+)?${methodName}\\s*\\(`);
                            
                            for (let i = 0; i < lines.length; i++) {
                                if (methodRegex.test(lines[i])) {
                                    return new vscode.Location(controllerUri, new vscode.Position(i, lines[i].indexOf(methodName)));
                                }
                            }
                        }
                        
                        // Default to start of file (or if cursor is before @)
                        return new vscode.Location(controllerUri, new vscode.Position(0, 0));
                    }
                }
            }

            return null;
        }
    });

    context.subscriptions.push(
        serveCommand, 
        makeController, 
        makeModel, 
        makeMiddleware, 
        makeMigration,
        definitionProvider
    );
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
}
