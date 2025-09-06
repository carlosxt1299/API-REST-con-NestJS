import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './products/product.entity';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'productos_user',
      password: 'productos_password',
      database: 'productos_db',
      entities: [Product],
      synchronize: true, // Solo para desarrollo
    }),
    ProductsModule,
  ],
})
export class AppModule {}