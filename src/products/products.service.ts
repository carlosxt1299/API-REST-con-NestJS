import { Injectable, ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { SearchProductsDto } from './dto/search-products.dto';

@Injectable()
export class ProductsService {
    constructor(
        @InjectRepository(Product)
        private readonly productRepo: Repository<Product>,
    ) { }

    async create(dto: CreateProductDto): Promise<Product> {
        const exists = await this.productRepo.findOne({ where: { sku: dto.sku } });
        if (exists) {
            throw new ConflictException('El SKU ya existe');
        }
        const product = this.productRepo.create(dto);
        return this.productRepo.save(product);
    }

    async update(id: number, dto: UpdateProductDto): Promise<Product> {
        const product = await this.productRepo.findOne({ where: { id } });
        if (!product) throw new NotFoundException('Producto no encontrado');
        if (dto.stock !== undefined && dto.stock < 0) {
            throw new BadRequestException('El stock no puede ser negativo');
        }
        Object.assign(product, dto);
        return this.productRepo.save(product);
    }

    async remove(id: number): Promise<void> {
        const product = await this.productRepo.findOne({ where: { id } });
        if (!product) throw new NotFoundException('Producto no encontrado');
        if (product.stock > 0) {
            throw new BadRequestException('No se puede eliminar un producto con stock mayor a cero');
        }
        await this.productRepo.delete(id);
    }

    async search(dto: SearchProductsDto) {
        const { page = 1, limit = 10, sortBy = 'id', order = 'ASC', filters = {} } = dto;

        const where: FindOptionsWhere<Product> = {};
        if (filters.id) where.id = filters.id;
        if (filters.nombre) where.nombre = Like(`%${filters.nombre}%`);
        if (filters.descripcion) where.descripcion = Like(`%${filters.descripcion}%`);
        if (filters.sku) where.sku = filters.sku;

        const [data, totalItems] = await this.productRepo.findAndCount({
            where,
            order: { [sortBy]: order },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            data,
            currentPage: page,
            totalPages: Math.ceil(totalItems / limit),
            totalItems,
        };
    }

    async findOne(id: number): Promise<Product | null> {
        return this.productRepo.findOne({ where: { id } });
    }
}