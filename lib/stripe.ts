// ============================================
// Stripe Integration (Preparado, sin keys requeridas aún)
// SIMULACIÓN ACTIVA cuando Stripe no está configurado
// ============================================

import { config } from './env';

// Intentar importar Stripe de forma condicional
let Stripe: any = null;
let stripe: any = null;

// Solo intentar cargar Stripe en el servidor y si tiene configuración
try {
  if (typeof window === 'undefined' && config.stripe.enabled && process.env.STRIPE_SECRET_KEY) {
    // Intentar cargar Stripe dinámicamente
    try {
      Stripe = require('stripe');
      // Manejar tanto export default como export named
      Stripe = Stripe.default || Stripe;
      
      // Inicializar Stripe solo si se cargó correctamente
      if (Stripe && process.env.STRIPE_SECRET_KEY) {
        stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
          apiVersion: '2024-12-18.acacia',
        });
        console.log('✅ Stripe inicializado correctamente');
      }
    } catch (importError) {
      // Stripe no está instalado
      console.log('ℹ️ Stripe package not installed, using simulation mode');
    }
  }
} catch (error) {
  // Configuración no disponible o error general
  console.log('ℹ️ Stripe not configured, using simulation mode');
}

export { stripe };

// ============================================
// SIMULACIÓN DE STRIPE (Mock Functions)
// ============================================

const SIMULATION_MODE = !stripe;

/**
 * Genera un ID simulado de Stripe
 */
function generateMockId(prefix: string): string {
  const random = Math.random().toString(36).substring(2, 15) + 
                 Math.random().toString(36).substring(2, 15);
  return `${prefix}_${random}`;
}

/**
 * Simulación de Product de Stripe
 */
interface MockProduct {
  id: string;
  name: string;
  description: string | null;
  active: boolean;
  metadata: Record<string, string>;
  created: number;
}

/**
 * Simulación de Price de Stripe
 */
interface MockPrice {
  id: string;
  product: string;
  unit_amount: number;
  currency: string;
  active: boolean;
  metadata: Record<string, string>;
  created: number;
}

/**
 * Simulación de Checkout Session de Stripe
 */
interface MockCheckoutSession {
  id: string;
  url: string;
  payment_status: string;
  customer_email: string | null;
  metadata: Record<string, string>;
}

// Almacenamiento simulado en memoria (solo para desarrollo)
const mockStorage: {
  products: Map<string, MockProduct>;
  prices: Map<string, MockPrice>;
} = {
  products: new Map(),
  prices: new Map(),
};

/**
 * Mock: Crear o actualizar producto
 */
async function mockCreateProduct(data: {
  name: string;
  description?: string;
  metadata?: Record<string, string>;
}): Promise<MockProduct> {
  const product: MockProduct = {
    id: generateMockId('prod'),
    name: data.name,
    description: data.description || null,
    active: true,
    metadata: data.metadata || {},
    created: Math.floor(Date.now() / 1000),
  };
  mockStorage.products.set(product.id, product);
  console.log('🧪 [SIMULACIÓN] Producto creado:', product.id, product.name);
  return product;
}

async function mockUpdateProduct(productId: string, data: {
  name?: string;
  description?: string;
  active?: boolean;
}): Promise<MockProduct> {
  const existing = mockStorage.products.get(productId);
  if (!existing) {
    throw new Error(`Product ${productId} not found`);
  }
  
  const updated: MockProduct = {
    ...existing,
    ...(data.name && { name: data.name }),
    ...(data.description !== undefined && { description: data.description }),
    ...(data.active !== undefined && { active: data.active }),
  };
  mockStorage.products.set(productId, updated);
  console.log('🧪 [SIMULACIÓN] Producto actualizado:', productId);
  return updated;
}

async function mockRetrieveProduct(productId: string): Promise<MockProduct> {
  const product = mockStorage.products.get(productId);
  if (!product) {
    throw new Error(`Product ${productId} not found`);
  }
  return product;
}

/**
 * Mock: Crear precio
 */
async function mockCreatePrice(data: {
  product: string;
  unit_amount: number;
  currency: string;
  metadata?: Record<string, string>;
}): Promise<MockPrice> {
  const price: MockPrice = {
    id: generateMockId('price'),
    product: data.product,
    unit_amount: data.unit_amount,
    currency: data.currency,
    active: true,
    metadata: data.metadata || {},
    created: Math.floor(Date.now() / 1000),
  };
  mockStorage.prices.set(price.id, price);
  console.log('🧪 [SIMULACIÓN] Precio creado:', price.id, `${data.unit_amount / 100} ${data.currency.toUpperCase()}`);
  return price;
}

async function mockRetrievePrice(priceId: string): Promise<MockPrice> {
  const price = mockStorage.prices.get(priceId);
  if (!price) {
    throw new Error(`Price ${priceId} not found`);
  }
  return price;
}

/**
 * Mock: Crear Checkout Session
 */
async function mockCreateCheckoutSession(data: {
  payment_method_types: string[];
  line_items: Array<{ price: string; quantity: number }>;
  mode: string;
  success_url: string;
  cancel_url: string;
  customer_email?: string;
  metadata?: Record<string, string>;
}): Promise<MockCheckoutSession> {
  const sessionId = generateMockId('cs');
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  
  // En modo simulación, redirigir a una página de éxito simulada
  const url = `${baseUrl}/registration/success?session_id=${sessionId}&simulated=true`;
  
  const session: MockCheckoutSession = {
    id: sessionId,
    url,
    payment_status: 'unpaid',
    customer_email: data.customer_email || null,
    metadata: data.metadata || {},
  };
  
  console.log('🧪 [SIMULACIÓN] Checkout Session creada:', sessionId);
  console.log('🧪 [SIMULACIÓN] Redirigir a:', url);
  
  return session;
}

/**
 * Crear Checkout Session dinámica para pagos de eventos
 * Ahora usa priceIds de Stripe en lugar de price_data dinámico
 * Usa simulación si Stripe no está configurado
 */
export async function createCheckoutSession({
  eventId,
  ticketType,
  quantity,
  amount,
  customerEmail,
  customerName,
  metadata,
  priceId
}: {
  eventId: string;
  ticketType: string;
  quantity: number;
  amount: number;
  customerEmail: string;
  customerName: string;
  metadata?: Record<string, string>;
  priceId?: string; // Stripe Price ID - preferido sobre price_data
}) {
  // Usar simulación si Stripe no está disponible
  if (SIMULATION_MODE || !stripe) {
    if (!priceId) {
      // En modo simulación, crear un priceId simulado
      priceId = generateMockId('price');
      console.log('🧪 [SIMULACIÓN] Usando priceId simulado:', priceId);
    }

    return await mockCreateCheckoutSession({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: quantity,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/registration/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/registration/cancel`,
      customer_email: customerEmail,
      metadata: {
        eventId,
        ticketType,
        customerName,
        ...metadata,
      },
    });
  }

  if (!priceId) {
    throw new Error('Price ID is required. Please ensure the event has been saved and synced with Stripe.');
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: quantity,
      },
    ],
    mode: 'payment',
    success_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/registration/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/registration/cancel`,
    customer_email: customerEmail,
    metadata: {
      eventId,
      ticketType,
      customerName,
      ...metadata,
    },
  });

  return session;
}

/**
 * Crear suscripción para creación de libros
 */
export async function createSubscription({
  customerEmail,
  planType,
  customerId,
}: {
  customerEmail: string;
  planType: 'monthly' | 'yearly';
  customerId?: string;
}) {
  if (!stripe) {
    throw new Error('Stripe is not configured');
  }

  // Crear o obtener customer
  let customer: Stripe.Customer;
  if (customerId) {
    customer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
  } else {
    const customers = await stripe.customers.list({
      email: customerEmail,
      limit: 1,
    });

    if (customers.data.length > 0) {
      customer = customers.data[0];
    } else {
      customer = await stripe.customers.create({
        email: customerEmail,
      });
    }
  }

  // Obtener price ID según plan
  const priceId = planType === 'monthly' 
    ? process.env.STRIPE_MONTHLY_PRICE_ID!
    : process.env.STRIPE_YEARLY_PRICE_ID!;

  if (!priceId) {
    throw new Error(`Price ID for ${planType} plan is not configured`);
  }

  // Crear suscripción
  const subscription = await stripe.subscriptions.create({
    customer: customer.id,
    items: [{ price: priceId }],
    payment_behavior: 'default_incomplete',
    payment_settings: { save_default_payment_method: 'on_subscription' },
    expand: ['latest_invoice.payment_intent'],
  });

  return {
    subscription,
    customer,
    clientSecret: (subscription.latest_invoice as Stripe.Invoice)?.payment_intent 
      ? ((subscription.latest_invoice as Stripe.Invoice).payment_intent as Stripe.PaymentIntent).client_secret
      : null,
  };
}

/**
 * Sincronizar Producto y Precios de Stripe para un evento
 * Crea o actualiza el producto y los precios automáticamente
 * Usa simulación si Stripe no está configurado
 */
export async function syncEventStripeProduct(
  event: { id: string; title: string; subtitle?: string; description?: string; stripeProductId?: string; stripePriceIds?: Record<string, string> },
  tickets: Array<{ id: string; label: string; price: number }>
): Promise<{ productId: string; priceIds: Record<string, string> }> {
  // Usar simulación si Stripe no está disponible
  if (SIMULATION_MODE || !stripe) {
    console.log('🧪 [SIMULACIÓN] Sincronizando producto y precios para evento:', event.id);
    
    // 1. Crear o actualizar Product (simulado)
    let productId = event.stripeProductId;
    
    if (!productId) {
      const product = await mockCreateProduct({
        name: event.title,
        description: event.subtitle || event.description || `Event registration for ${event.title}`,
        metadata: {
          eventId: event.id,
          type: 'event'
        }
      });
      productId = product.id;
    } else {
      try {
        await mockRetrieveProduct(productId);
        await mockUpdateProduct(productId, {
          name: event.title,
          description: event.subtitle || event.description || `Event registration for ${event.title}`,
        });
      } catch (error: any) {
        // Si el producto no existe, crear uno nuevo
        const product = await mockCreateProduct({
          name: event.title,
          description: event.subtitle || event.description || `Event registration for ${event.title}`,
          metadata: {
            eventId: event.id,
            type: 'event'
          }
        });
        productId = product.id;
      }
    }
    
    // 2. Crear/actualizar Prices para cada ticket (simulado)
    const priceIds: Record<string, string> = {};
    const existingPriceIds = event.stripePriceIds || {};
    
    for (const ticket of tickets) {
      const existingPriceId = existingPriceIds[ticket.id];
      const currentAmount = Math.round(ticket.price * 100); // Convertir a øre
      
      if (existingPriceId) {
        try {
          const existingPrice = await mockRetrievePrice(existingPriceId);
          
          if (existingPrice.unit_amount !== currentAmount || existingPrice.product !== productId) {
            // El precio cambió, crear nuevo precio
            const newPrice = await mockCreatePrice({
              product: productId,
              unit_amount: currentAmount,
              currency: 'nok',
              metadata: {
                ticketId: ticket.id,
                ticketLabel: ticket.label,
                eventId: event.id
              }
            });
            priceIds[ticket.id] = newPrice.id;
          } else {
            // El precio es el mismo, usar el existente
            priceIds[ticket.id] = existingPriceId;
          }
        } catch (error: any) {
          // Si el precio no existe, crear uno nuevo
          const price = await mockCreatePrice({
            product: productId,
            unit_amount: currentAmount,
            currency: 'nok',
            metadata: {
              ticketId: ticket.id,
              ticketLabel: ticket.label,
              eventId: event.id
            }
          });
          priceIds[ticket.id] = price.id;
        }
      } else {
        // Crear nuevo precio
        const price = await mockCreatePrice({
          product: productId,
          unit_amount: currentAmount,
          currency: 'nok',
          metadata: {
            ticketId: ticket.id,
            ticketLabel: ticket.label,
            eventId: event.id
          }
        });
        priceIds[ticket.id] = price.id;
      }
    }
    
    console.log('🧪 [SIMULACIÓN] Sincronización completada:', { productId, priceIds });
    return { productId, priceIds };
  }

  // 1. Crear o actualizar Product
  let productId = event.stripeProductId;
  
  if (!productId) {
    // Crear nuevo producto
    const product = await stripe.products.create({
      name: event.title,
      description: event.subtitle || event.description || `Event registration for ${event.title}`,
      metadata: {
        eventId: event.id,
        type: 'event'
      }
    });
    productId = product.id;
  } else {
    // Actualizar producto existente
    try {
      await stripe.products.update(productId, {
        name: event.title,
        description: event.subtitle || event.description || `Event registration for ${event.title}`,
      });
    } catch (error: any) {
      // Si el producto no existe, crear uno nuevo
      if (error.code === 'resource_missing') {
        const product = await stripe.products.create({
          name: event.title,
          description: event.subtitle || event.description || `Event registration for ${event.title}`,
          metadata: {
            eventId: event.id,
            type: 'event'
          }
        });
        productId = product.id;
      } else {
        throw error;
      }
    }
  }

  // 2. Crear/actualizar Prices para cada ticket
  const priceIds: Record<string, string> = {};
  const existingPriceIds = event.stripePriceIds || {};

  for (const ticket of tickets) {
    const existingPriceId = existingPriceIds[ticket.id];
    const currentAmount = Math.round(ticket.price * 100); // Convertir a øre (centavos NOK)

    if (existingPriceId) {
      try {
        // Verificar si el precio existe y si el monto cambió
        const existingPrice = await stripe.prices.retrieve(existingPriceId);
        
        if (existingPrice.unit_amount !== currentAmount || existingPrice.product !== productId) {
          // El precio cambió o el producto cambió, crear nuevo precio
          // (Stripe no permite editar precios existentes, hay que crear uno nuevo)
          const newPrice = await stripe.prices.create({
            product: productId,
            unit_amount: currentAmount,
            currency: 'nok',
            metadata: {
              ticketId: ticket.id,
              ticketLabel: ticket.label,
              eventId: event.id
            }
          });
          priceIds[ticket.id] = newPrice.id;
        } else {
          // El precio es el mismo, usar el existente
          priceIds[ticket.id] = existingPriceId;
        }
      } catch (error: any) {
        // Si el precio no existe, crear uno nuevo
        if (error.code === 'resource_missing') {
          const price = await stripe.prices.create({
            product: productId,
            unit_amount: currentAmount,
            currency: 'nok',
            metadata: {
              ticketId: ticket.id,
              ticketLabel: ticket.label,
              eventId: event.id
            }
          });
          priceIds[ticket.id] = price.id;
        } else {
          throw error;
        }
      }
    } else {
      // Crear nuevo precio
      const price = await stripe.prices.create({
        product: productId,
        unit_amount: currentAmount,
        currency: 'nok',
        metadata: {
          ticketId: ticket.id,
          ticketLabel: ticket.label,
          eventId: event.id
        }
      });
      priceIds[ticket.id] = price.id;
    }
  }

  return {
    productId,
    priceIds
  };
}

/**
 * Desactivar producto de Stripe cuando se elimina un evento
 * Usa simulación si Stripe no está configurado
 */
export async function deleteEventStripeProduct(productId: string) {
  // Usar simulación si Stripe no está disponible
  if (SIMULATION_MODE || !stripe) {
    try {
      await mockUpdateProduct(productId, { active: false });
      console.log('🧪 [SIMULACIÓN] Producto desactivado:', productId);
    } catch (error: any) {
      // Si el producto no existe, no hacer nada
      console.log('🧪 [SIMULACIÓN] Producto no encontrado o ya desactivado:', productId);
    }
    return;
  }

  try {
    // Desactivar el producto (no lo eliminamos por si acaso hay historial de pagos)
    await stripe.products.update(productId, { active: false });
  } catch (error: any) {
    // Si el producto no existe, no hacer nada
    if (error.code !== 'resource_missing') {
      throw error;
    }
  }
}

/**
 * Verificar estado de una sesión de checkout
 * Usa simulación si Stripe no está configurado
 */
export async function verifyCheckoutSession(sessionId: string) {
  // En modo simulación, retornar datos simulados
  if (SIMULATION_MODE || !stripe) {
    console.log('🧪 [SIMULACIÓN] Verificando sesión:', sessionId);
    return {
      id: sessionId,
      payment_status: 'paid',
      status: 'complete',
      customer_email: null,
      metadata: {},
    } as any;
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  return session;
}

