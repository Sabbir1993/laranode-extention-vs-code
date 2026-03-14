const vscode = require('vscode');
const path = require('path');
const fs = require('fs');

/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
    console.log('LaraNode extension is now active!');

    // Command: Artisan Serve
    let serveCommand = vscode.commands.registerCommand('laranode.artisan.serve', () => {
        const terminal = vscode.window.createTerminal('LaraNode Artisan');
        terminal.show();
        terminal.sendText('node artisan serve');
    });

    // Command: Artisan Make Controller
    let makeController = vscode.commands.registerCommand('laranode.artisan.make.controller', async () => {
        const name = await vscode.window.showInputBox({ prompt: 'Enter Controller Name (e.g. UserController)' });
        if (name) {
            const terminal = vscode.window.createTerminal('LaraNode Artisan');
            terminal.show();
            terminal.sendText(`node artisan make:controller ${name}`);
        }
    });

    // Command: Artisan Make Model
    let makeModel = vscode.commands.registerCommand('laranode.artisan.make.model', async () => {
        const name = await vscode.window.showInputBox({ prompt: 'Enter Model Name (e.g. User)' });
        if (name) {
            const terminal = vscode.window.createTerminal('LaraNode Artisan');
            terminal.show();
            terminal.sendText(`node artisan make:model ${name}`);
        }
    });

    // Command: Artisan Make Middleware
    let makeMiddleware = vscode.commands.registerCommand('laranode.artisan.make.middleware', async () => {
        const name = await vscode.window.showInputBox({ prompt: 'Enter Middleware Name (e.g. Authenticate)' });
        if (name) {
            const terminal = vscode.window.createTerminal('LaraNode Artisan');
            terminal.show();
            terminal.sendText(`node artisan make:middleware ${name}`);
        }
    });

    // Command: Artisan Make Migration
    let makeMigration = vscode.commands.registerCommand('laranode.artisan.make.migration', async () => {
        const name = await vscode.window.showInputBox({ prompt: 'Enter Migration Name (e.g. create_users_table)' });
        if (name) {
            const terminal = vscode.window.createTerminal('LaraNode Artisan');
            terminal.show();
            terminal.sendText(`node artisan make:migration ${name}`);
        }
    });

    context.subscriptions.push(serveCommand, makeController, makeModel, makeMiddleware, makeMigration);
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
}
