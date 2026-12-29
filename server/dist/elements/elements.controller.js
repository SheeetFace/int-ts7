var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Delete, Param, Post } from '@nestjs/common';
import { ElementsService } from './elements.service.js';
import { UpsertElementDto } from './dto.js';
let ElementsController = class ElementsController {
    elements;
    constructor(elements) {
        this.elements = elements;
    }
    upsert(pageId, dto) {
        return this.elements.upsert(pageId, dto);
    }
    remove(id) {
        return this.elements.remove(id);
    }
};
__decorate([
    Post('pages/:pageId/elements'),
    __param(0, Param('pageId')),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpsertElementDto]),
    __metadata("design:returntype", void 0)
], ElementsController.prototype, "upsert", null);
__decorate([
    Delete('elements/:id'),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ElementsController.prototype, "remove", null);
ElementsController = __decorate([
    Controller(),
    __metadata("design:paramtypes", [ElementsService])
], ElementsController);
export { ElementsController };
//# sourceMappingURL=elements.controller.js.map