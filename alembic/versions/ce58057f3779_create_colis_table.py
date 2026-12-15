"""create colis table

Revision ID: ce58057f3779
Revises: 14e1ff6fcc58
Create Date: 2026-12-15 16:44:32.312314

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'ce58057f3779'
down_revision: Union[str, Sequence[str], None] = '14e1ff6fcc58'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # counter for tracking numbers: two parcels can never get the same number
    op.execute("CREATE SEQUENCE colis_numero_seq")
    op.create_table('colis',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('numero_suivi', sa.String(length=20), nullable=False),
    sa.Column('description', sa.Text(), nullable=False),
    sa.Column('poids', sa.Numeric(precision=10, scale=2), nullable=False),
    sa.Column('statut', sa.Enum('CREE', 'COLLECTE', 'EN_STOCK', 'EN_TRANSIT', 'LIVRE', name='statut_colis'), nullable=False),
    sa.Column('priorite', sa.Enum('BASSE', 'NORMALE', 'HAUTE', name='priorite'), nullable=False),
    sa.Column('ville_destination', sa.String(length=100), nullable=False),
    sa.Column('date_creation', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('chemin_preuve_livraison', sa.String(length=255), nullable=True),
    sa.Column('id_client_expediteur', sa.Integer(), nullable=False),
    sa.Column('id_destinataire', sa.Integer(), nullable=False),
    sa.Column('id_zone', sa.Integer(), nullable=False),
    sa.Column('id_livreur', sa.Integer(), nullable=True),
    sa.ForeignKeyConstraint(['id_client_expediteur'], ['client_expediteur.id'], ondelete='RESTRICT'),
    sa.ForeignKeyConstraint(['id_destinataire'], ['destinataire.id'], ondelete='RESTRICT'),
    sa.ForeignKeyConstraint(['id_livreur'], ['livreur.id'], ondelete='RESTRICT'),
    sa.ForeignKeyConstraint(['id_zone'], ['zone.id'], ondelete='RESTRICT'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('numero_suivi')
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table('colis')
    op.execute("DROP TYPE statut_colis")
    op.execute("DROP TYPE priorite")
    op.execute("DROP SEQUENCE colis_numero_seq")
