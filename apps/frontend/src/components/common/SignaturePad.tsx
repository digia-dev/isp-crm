import React, { useRef } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Button, Space, Card } from 'antd';
import { UndoOutlined, SaveOutlined } from '@ant-design/icons';

interface SignaturePadProps {
  onSave: (base64: string) => void;
  title?: string;
}

export const SignaturePad: React.FC<SignaturePadProps> = ({ onSave, title = 'Digital Signature' }) => {
  const sigCanvas = useRef<SignatureCanvas>(null);

  const clear = () => {
    sigCanvas.current?.clear();
  };

  const save = () => {
    if (sigCanvas.current?.isEmpty()) {
      return;
    }
    const dataUrl = sigCanvas.current?.getTrimmedCanvas().toDataURL('image/png');
    if (dataUrl) {
      onSave(dataUrl);
    }
  };

  return (
    <Card title={title} size="small" style={{ width: '100%', marginBottom: 16 }}>
      <div style={{ border: '1px solid #d9d9d9', borderRadius: 4, background: '#fafafa', cursor: 'crosshair' }}>
        <SignatureCanvas
          ref={sigCanvas}
          penColor="black"
          canvasProps={{
            width: 500,
            height: 200,
            className: 'sigCanvas',
            style: { width: '100%', height: 200 }
          }}
        />
      </div>
      <div style={{ marginTop: 12, textAlign: 'right' }}>
        <Space>
          <Button icon={<UndoOutlined />} onClick={clear}>
            Hapus
          </Button>
          <Button type="primary" icon={<SaveOutlined />} onClick={save}>
            Simpan Tanda Tangan
          </Button>
        </Space>
      </div>
    </Card>
  );
};
