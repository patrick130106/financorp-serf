import {
  describe,
  expect,
  it
} from "vitest";

import {
  CategoriaFlyweightFactory
} from "../app/patterns/flyweight/CategoriaFlyweight";

describe("CategoriaFlyweightFactory", () => {
  it("reutiliza la misma instancia para una categoría", () => {
    const primera = CategoriaFlyweightFactory.obtener("Laptop");
    const segunda = CategoriaFlyweightFactory.obtener("Laptop");

    expect(primera).toBe(segunda);
  });

  it("crea instancias diferentes para categorías diferentes", () => {
    const laptop = CategoriaFlyweightFactory.obtener("Laptop");
    const red = CategoriaFlyweightFactory.obtener("Red");

    expect(laptop).not.toBe(red);
    expect(laptop.obtenerNombre()).toBe("Laptop");
    expect(red.obtenerNombre()).toBe("Red");
  });

  it("comparte los datos intrínsecos de la categoría", () => {
    const categoria = CategoriaFlyweightFactory.obtener("Smartphone");

    expect(categoria.obtenerIcono()).toBe("▯");
    expect(categoria.obtenerDescripcion()).toContain("móviles");
    expect(categoria.obtenerLimiteCritico()).toBe(100);
    expect(categoria.obtenerEtiqueta()).toContain("Smartphone");
  });

  it("combina datos compartidos con el estado extrínseco del producto", () => {
    const categoria = CategoriaFlyweightFactory.obtener("Accesorio");
    const resultado = categoria.combinarConEstado({
      codigo: "PROD-100",
      nombre: "Adaptador USB-C",
      stock: 80
    });

    expect(resultado).toMatchObject({
      categoria: "Accesorio",
      codigo: "PROD-100",
      producto: "Adaptador USB-C",
      stock: 80,
      stockCritico: true
    });
  });

  it("identifica un producto con stock superior al límite", () => {
    const resultado = CategoriaFlyweightFactory
      .obtener("Laptop")
      .combinarConEstado({
        codigo: "PROD-101",
        nombre: "Laptop de prueba",
        stock: 101
      });

    expect(resultado.stockCritico).toBe(false);
  });

  it("mantiene como máximo cuatro objetos compartidos", () => {
    CategoriaFlyweightFactory.precargar();

    expect(CategoriaFlyweightFactory.cantidadInstancias()).toBe(4);
    expect(CategoriaFlyweightFactory.obtenerEstadisticas())
      .toMatchObject({
        categoriasCompartidas: 4,
        categoriasDisponibles: 4
      });
  });
});
