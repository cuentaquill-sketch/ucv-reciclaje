import { View, Text, StyleSheet } from 'react-native';
import { ScanQrCode } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { registrarAccionReciclaje } from '@/mvc/Controller';

export default function EscanearScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanMessage, setScanMessage] = useState('');
  const lastScanRef = useRef<number>(0);

  useEffect(() => {
    if (!permission || !permission.granted) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <ScanQrCode size={80} color="#16a34a" />
        <Text style={styles.title}>Escanear QR</Text>
        <Text style={styles.description}>
          Escanea el código QR en los puntos de reciclaje para registrar tu actividad y ganar recompensas
        </Text>
      </View>
      <View style={styles.cameraContainer}>
        {permission?.granted ? (
          <CameraView
            style={styles.camera}
            facing="back"
            onBarcodeScanned={(result: any) => {
              const now = Date.now();
              if (now - lastScanRef.current < 3000) return;
              lastScanRef.current = now;
              const data: string = result?.data;
            const res: any = registrarAccionReciclaje(1, data);
            if (res && res.ok) {
              const tipo = res.punto?.tipo_residuo ?? res.tipoInferido ?? 'QR';
              const puntos = res.puntosAsignados ?? 10;
              setScanMessage(`+${puntos} puntos por reciclaje (${tipo})`);
            } else {
              if (res?.error === 'rate_limit') {
                const secs = Math.ceil((res.retry_after_ms ?? 0) / 1000);
                setScanMessage(`Escaneo repetido. Intenta en ${secs}s`);
              } else if (res?.error === 'usuario no existe') {
                setScanMessage('Usuario no válido');
              } else {
                setScanMessage('No se pudo registrar el escaneo');
              }
            }
          }}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>Permite acceso a la cámara para escanear</Text>
          </View>
        )}
      </View>

      {scanMessage ? <Text style={styles.feedback}>{scanMessage}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  content: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  cameraContainer: {
    flex: 1,
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  camera: {
    flex: 1,
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e5e7eb',
    borderRadius: 12,
  },
  feedback: {
    marginTop: 12,
    fontSize: 14,
    color: '#1f2937',
    textAlign: 'center',
  },
  placeholderText: {
    fontSize: 16,
    color: '#6b7280',
  },
});
