export class ModuleGraphError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ModuleGraphError'
  }
}
